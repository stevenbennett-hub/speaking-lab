# Bilingual terminology for curriculum authors

**Status:** terms set by Mr. Bennett, Nov 25, 2026 (L6.1). Applies to student-facing instruction in concept lessons, objective checks and narration scripts. Machine-readable copy: `terminology.json` (used by the report tool below). Spanish stays draft until Mr. Bennett reviews it.

## Preferred terms
| English | Spanish | Notes |
| --- | --- | --- |
| teacher | **profesor** | "tu profesor", "el profesor". Not "docente" or "maestro" in student-facing instruction. "Sr. Bennett" where the English names him. |
| classmate | **compañero de clase** | A partner in pair work may stay "compañero" (or "pareja") when the context is clearly pair work. Inclusive phrasing ("un compañero o una compañera") is welcome where natural. |
| audience | **público** | Not "audiencia". Applied Nov 25, 2026 (I-37) to every daily objective, lesson objective and check; `journals.json`, `achievements.json`, `units.json` and the classic page still use "audiencia" in places (listed by `learn-terms.mjs` for the next Spanish review). |
| speaking outline | **esquema de exposición** | Authorized Nov 25, 2026 (I-37). Not "esquema para hablar". A cue card ("tarjeta de pistas") is a different object. |
| preparation outline | **esquema de preparación** | Authorized Nov 25, 2026 (I-37). |
| speaker | **orador** | "oradora", "oradores". Use "orador" in definitions and objectives. "Quien habla" is a natural, gender-inclusive alternative inside a sentence; keep it where it reads better. |
| headphones or earbuds | **audífonos** | Matches the classroom technology policy. Not "auriculares". |
| feedback | **retroalimentación** | "Comentarios" only for comments on a draft. |
| learning objective | **objetivo de aprendizaje** | Also "objetivo de lenguaje" for the language objective. "Meta" is fine for other goals ("meta persuasiva"). |
| today's goal | **meta de hoy** | Mr. Bennett, Nov 26, 2026: the lesson's opening card shows "Today's goal" / "Meta de hoy", and the narration reads the same words. |
| sentence-frame blank (___) | **espacio en blanco** | Mr. Bennett, Nov 26, 2026: how narration reads a blank ("blank" in English). |
| Speaking Lab | **Speaking Lab** | The platform's proper name; never translated (Mr. Bennett, Nov 26, 2026). |

## How to use it
- **No search-and-replace.** Grammar, gender agreement and context decide the right form. Fix each place by hand, in the lesson file, and keep card ids.
- **Check a package before delivery:** `node tests/tools/learn-terms.mjs path/to/lesson.json` lists every variant with its location and context. It changes nothing. Many "compañero" findings are pair-work partners and are fine; the report is for review, not a rule.
- **Also check** with the corrected narration tool (`node tests/tools/learn-validate.mjs --scripts`, which reads only the site's lessons) and the validator.

## Inconsistencies found in the integrated lessons

**Status (Nov 25, 2026):** T-1 to T-4, T-6 and T-7 were corrected by hand with Mr. Bennett's authorization, each recorded in the lesson's change log (`u1-respectful-audience` 0.1.2, `u1-transactional-communication` 0.1.1, `u6-understanding-persuasion` 0.3.1, `u1-speech-anxiety` 0.1.1, `objective-checks.json`). **T-5 was reviewed and kept**: "Quien habla" reads naturally and inclusively in that sentence. The four Unit 1 completion lessons follow the guide apart from T-7.
From `node tests/tools/learn-terms.mjs`, Nov 25, 2026 (32 places listed; these are the ones that need a change or a decision):

| # | Where | Now | Suggested |
| --- | --- | --- | --- |
| T-1 | `u1-respectful-audience` c07 prompt | "Cuando tu **docente** permita conversar en parejas…" | "tu **profesor**" |
| T-2 | `objective-checks.json` w03d4 option a feedback | "Esa es la **meta de aprendizaje**." | "el **objetivo de aprendizaje**" |
| T-3 | `objective-checks.json` w13d1 option b feedback; w01d3 option a feedback | "la **meta de hoy**" | "el **objetivo de hoy**" (or "el objetivo de aprendizaje de hoy") |
| T-4 | `u1-respectful-audience` objectives.lang and vocabulary "distraction" definition | "quien habla" | "el orador" in the objective and the definition (the guide's rule for definitions and objectives); "quien habla" may stay in c06 feedback and c09 |
| T-5 | `u1-transactional-communication` c04 | "**Quien habla** envía palabras…" | Consider "El orador envía palabras…" to match the C1.2 lessons |
| T-6 | Classmate (not partner) contexts: `u1-respectful-audience` c01 ("tus compañeros"), c05 example 2, c06 prompt and option c; `u1-transactional-communication` c01; `u6-understanding-persuasion` c09 ("tus compañeros ya apoyan") | "compañero(s)" | "compañero(s) de clase", or an inclusive form, where the sentence means a classmate |
| T-7 | `u1-speech-anxiety` c03 ("sin compararte con tus compañeros") | "compañeros" (classmates) | "compañeros de clase" |


Unit 1 completion (C2.3–C2.6) otherwise follows the guide: "profesor" for the teacher, and "compañero" only for pair-work partners.

**Open (C4/C5, I-37):** "speaking outline" is "esquema para hablar" in the daily objectives and Unit 1, but "esquema de exposición" in the Unit 2 outline lesson. Mr. Bennett chooses one for this guide; ChatGPT then aligns the lesson. The Unit 2 checks rewritten in the C3 review use "esquema para hablar". Unit 3 uses "apoyo visual" for a presentation aid and Unit 4 uses "utilería" for props, both consistent with the daily objectives. `learn-terms.mjs` on the thirteen Unit 3–4 lessons (7 places): "audiencia" three times and "compañero(s)" twice in lesson objectives that copy the **daily objectives in `lessons.json` word for word** (w06d2 lang, w06d5, w09d5; w07d3), so a change belongs in the Lesson Manager first (Mr. Bennett); "comentarios" twice in `u3-rehearse-revise` (c04 heading, c08) where rehearsal feedback is meant, so "retroalimentación" would follow the guide (ChatGPT). Issue I-37.

Pair-work uses of "compañero" (practice cards and their tips in all six lessons, the C2.2 drawing activity) are consistent with the guide and need no change.

**The site's own interface** (not curriculum) uses "maestro" about 110 times (49 in `site/js/`, 66 in the classic `index.html`), some teacher-facing ("Vista previa del maestro", "Herramientas del maestro") and many student-facing ("Verificado por el maestro", "Se requiere autorización del maestro"). They are left for the Spanish review of the interface; a reviewed pass, not a replacement, is recommended.

**Applied (C8, Nov 25, 2026, authorized by Mr. Bennett, I-37):** all 31 places in `review/TERMINOLOGY_PROPOSAL.md`: "esquema de exposición" in 12 places (2 daily objectives, 6 check texts, 4 lesson texts) and "público" in 19 (16 daily-objective entries and the 3 lesson objectives copied from them), each phrase checked for agreement ("la audiencia" → "el público", "una audiencia respetuosa" → "un público respetuoso"). Journal 12 also uses "esquema de exposición" (Spanish was already draft). Objective-check revisions are unchanged (they use the English objectives); the narration inventory is regenerated.
