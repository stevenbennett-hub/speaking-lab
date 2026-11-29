# Spanish terminology change proposal (for Mr. Bennett's authorization)

**Nov 25, 2026 (C6/C7 integration).** ChatGPT recommends three terms. **Nothing has been changed.** This lists every place the change would touch, generated from the repository (`site/data/lessons.json`, the lesson files and `objective-checks.json`). Issue I-37.

| English | Recommended Spanish | Now in use | Places to change |
| --- | --- | --- | --- |
| speaking outline | **esquema de exposición** | "esquema para hablar" (daily objectives, Unit 1, checks); "tarjeta de pistas" for the cue card (Units 2 and 4, a different object: keep) | 12 |
| preparation outline | **esquema de preparación** | already used everywhere (25 places) | 0 |
| audience | **público** | "audiencia" in 16 daily-objective entries and 3 lesson objectives copied from them | 19 |

## What authorization would change, in order
1. **`lessons.json` (authoritative; Mr. Bennett's Lesson Manager or a direct edit he authorizes):** the 2 "esquema para hablar" and 16 "audiencia" entries below, by hand (grammar and gender agreement checked; no search-and-replace). Their Spanish review status returns to draft (`SLManage.reviewAfterEdit`).
2. **Lesson objectives copied from those days**, so each lesson still matches its day: `u3-speech-openings-closings` (w06d2 lang), `u3-true-stories` (w06d5), `u4-props-and-speaking` (w09d5); version bump and change note in each.
3. **Lesson text and checks** using "esquema para hablar": `u1-keyword-rehearsal` (2), `u1-transactional-communication` (1), `u2-speech-outlines` (1), `objective-checks.json` (6, in checks Claude wrote).
4. **Revision hashes:** none change. `objectivesRev` is computed from the English objectives only, so the Spanish edits leave every check's revision current (the tests confirm it after the change).
5. **Narration inventory:** regenerated; the Spanish scripts for the changed cards and checks get new revisions (no audio exists).
6. **Guide:** `docs/learn/TERMINOLOGY.md` and `terminology.json` gain the speaking-outline and preparation-outline rows; `learn-terms.mjs` then reports any remaining variant.

Not changed by this proposal: "tarjeta de pistas" (a cue card, a different object from the outline); English text; any card id.

## Speaking outline: "esquema para hablar" → "esquema de exposición" (12 places)
| File | Where | Now | Context |
| --- | --- | --- | --- |
| `lessons.json` | `/days/w02d2/col/es` | esquema para hablar | …Puedo completar un esquema para hablar con palabras clave y ensayar de forma e… |
| `lessons.json` | `/days/w05d2/learn/es` | esquema para hablar | …o distinguir entre un esquema de preparación y un esquema para hablar, y empezar el mío.… |
| `objective-checks.json` | `/days/w02d2/checks[col]/prompt/es` | esquema para hablar | …¿Qué debe hacer posible hoy tu esquema para hablar?… |
| `objective-checks.json` | `/days/w02d2/checks[col]/options[c]/text/es` | esquema para hablar | …Completar tu esquema para hablar con palabras clave y ensayar de forma e… |
| `objective-checks.json` | `/days/w05d2/checks[goal]/options[b]/text/es` | esquema para hablar | …de preparación construye el discurso completo; el esquema para hablar tiene notas breves para presentarlo.… |
| `objective-checks.json` | `/days/w05d2/checks[goal]/options[c]/text/es` | esquema para hablar | …El esquema para hablar es el guion completo que lees palabra p… |
| `objective-checks.json` | `/days/w05d2/checks[goal]/options[c]/feedback/es` | esquema para hablar | …Un esquema para hablar usa palabras clave y frases cortas, no … |
| `objective-checks.json` | `/days/w05d2/checks[goal]/explanation/es` | esquema para hablar | …ema de preparación contiene el plan completo y el esquema para hablar, solo lo necesario para presentarlo.… |
| `u1-keyword-rehearsal.json` | `/vocabulary[speaking-outline]/term/es` | esquema para hablar | …esquema para hablar… |
| `u1-keyword-rehearsal.json` | `/cards[c07]/body/es[0]` | esquema para hablar | …Un esquema para hablar condensa el esquema de preparación en r… |
| `u1-transactional-communication.json` | `/cards[c05]/examples[0]/text/es` | esquema para hablar | …«Abre el esquema». Un compañero pregunta: «¿El esquema para hablar?». Aclaras cuál.… |
| `u2-speech-outlines.json` | `/objectives/learn/es` | esquema para hablar | …o distinguir entre un esquema de preparación y un esquema para hablar, y empezar el mío.… |

Already "esquema de exposición": `u2-speech-outlines` (5 places).

## Audience: "audiencia" → "público" (19 places)
| File | Where | Now | Context |
| --- | --- | --- | --- |
| `lessons.json` | `/days/w02d4/learn/es` | audiencia | …Puedo presentar mi discurso o, como parte de la audiencia, identificar el gancho y las tres parte… |
| `lessons.json` | `/days/w03d1/learn/es` | audiencia | …Puedo analizar quién forma mi audiencia y explicar cómo eso cambia lo que digo.… |
| `lessons.json` | `/days/w03d1/lang/es` | audiencia | …Puedo describir una audiencia usando las palabras demográfico y psico… |
| `lessons.json` | `/days/w03d1/success/es[0]` | audiencia | …Escribí tres datos sobre la audiencia de nuestra clase.… |
| `lessons.json` | `/days/w03d3/learn/es` | audiencia | … el Mes de la Herencia y enfocar mi tema según la audiencia y el tiempo.… |
| `lessons.json` | `/days/w06d2/lang/es` | audiencia | … como primero, luego y finalmente para guiar a la audiencia.… |
| `lessons.json` | `/days/w06d5/learn/es` | audiencia | …a corta y real a cada punto principal para que la audiencia conecte con mi persona.… |
| `lessons.json` | `/days/w08d2/success/es[1]` | audiencia | …Cumplí con las expectativas de una audiencia respetuosa.… |
| `lessons.json` | `/days/w08d4/learn/es` | audiencia | …ón de recuperación y apoyar a mis compañeros como audiencia.… |
| `lessons.json` | `/days/w09d1/success/es[1]` | audiencia | …ué un beneficio del discurso extemporáneo para la audiencia.… |
| `lessons.json` | `/days/w09d5/learn/es` | audiencia | … demostración con utilería mientras le hablo a la audiencia.… |
| `lessons.json` | `/days/w09d5/success/es[1]` | audiencia | …Seguí hablándole a la audiencia mientras usaba la utilería.… |
| `lessons.json` | `/days/w10d2/learn/es` | audiencia | …uedo presentar un discurso de demostración que la audiencia pueda seguir paso a paso.… |
| `lessons.json` | `/days/w10d4/success/es[1]` | audiencia | …Cumplí con las expectativas de una audiencia respetuosa.… |
| `lessons.json` | `/days/w12d4/learn/es` | audiencia | …s narrativos y las recuperaciones manteniendo una audiencia segura y respetuosa.… |
| `lessons.json` | `/days/w16d3/success/es[1]` | audiencia | …Cumplí con las expectativas de una audiencia respetuosa.… |
| `u3-speech-openings-closings.json` | `/objectives/lang/es` | audiencia | … como primero, luego y finalmente para guiar a la audiencia.… |
| `u3-true-stories.json` | `/objectives/learn/es` | audiencia | …a corta y real a cada punto principal para que la audiencia conecte con mi persona.… |
| `u4-props-and-speaking.json` | `/objectives/learn/es` | audiencia | … demostración con utilería mientras le hablo a la audiencia.… |

## Preparation outline: no change needed
"esquema de preparación" is already the only form (25 places: `lessons.json` 5, checks 7, lessons 13).
