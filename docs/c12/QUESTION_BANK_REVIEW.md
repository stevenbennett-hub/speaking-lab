# Unit 1 SkillScore banks: quality review (Phase C, Nov 27, 2026)

**Status:** all 129 questions are drafts, pending Mr. Bennett's review and a human Spanish review (I-59). This review covers answer-length patterns, distractor plausibility, ambiguity, reading load and English/Spanish independence. Questions were changed only where the wording itself improved, never to hit a number.

## 1. Answer-length patterns

- **Phase B:** distractors were lengthened so the correct answer was no longer usually the longest option.
- **New pattern found:** after that change, the correct answer was almost never the *shortest* option. The cause was a set of throwaway distractors, such as "A blank card", "Key words never work." and "Sit down and refuse to continue.", which were short and easy to eliminate.
- **Phase C change:** those were replaced with plausible misconceptions, and correct answers that said more than they needed to were tightened. Examples:
  - Pace: "Where you look" became "How long your speech lasts".
  - Nervous speaker: "It's a normal reaction that many speakers have." became "It's a normal reaction."
  - Note cards: "A blank card" became "“Soccer”" (a cue too vague to help).
  - Mind goes blank: "Sit down and refuse to continue" became "Skip ahead to your conclusion".
- **Current distribution:** `QUESTION_BANKS.md` reports where the correct answer falls when the options are sorted by length, for every bank. Some leaning remains:
  - Ethics: position 3 in 12 of 17 questions.
  - Keyword rehearsal: position 2 in 10 of 15.
  - Transactional, speech anxiety and keyword rehearsal: the correct answer is never the longest.
- **The test** (`tests/skillscore.test.mjs`) catches only a strong cue: the unique longest or the unique shortest in more than 35% of a bank's questions. The finer distribution is left to human judgment.

## 2. Language-dependent examples (English and Spanish)

- **Communication Barriers q05:** the example relied on "table" meaning both a chart and furniture. That double meaning doesn't exist in Spanish ("tabla" is not furniture). It now reads "A listener hears an unfamiliar term and isn't sure what it means" / «Quien escucha oye un término desconocido y no sabe qué significa», which works in both languages.
- **Every other quoted word or phrase** in the banks was checked; there are 25 such items. Each works independently in both languages:
  - "to the right" / «a la derecha» (a matter of viewpoint, not a pun);
  - "the usual spot" / «el lugar de siempre»;
  - "progress" / «progreso»;
  - "Uh-huh" / «Ajá»;
  - "Cooking" / «Cocinar»;
  - and the others.
- **Spanish grammar:** answer options now match the question's grammar, for example speech anxiety q01, where every option starts with «Que…».

## 3. Reading load

| Bank | Prompt words (average / maximum) | Option words (average) |
| --- | --- | --- |
| Respectful audience | 14.2 / 32 | 8.3 |
| Transactional | 17.4 / 34 | 5.8 |
| Communication barriers | 14.7 / 23 | 7.1 |
| Speech anxiety | 12.4 / 25 | 7.8 |
| Delivery | 13.4 / 23 | 7.0 |
| Ethics | 14.0 / 25 | 8.3 |
| Keyword rehearsal | 12.6 / 23 | 8.3 |

Two scenario prompts exceed 30 words: respectful audience q08 and transactional q10. Both are tier-3 scenarios that need their context. Everything else is a short scenario or a direct question.

## 4. Items for Mr. Bennett's attention

- **Ethics:** the questions on AI permission levels follow the class default (grammar and spelling). Check that the wording matches how you explain the levels.
- **Respectful audience q09–q12:** these devices questions follow the classroom technology policy. Check the accommodation phrasing.
- **Spanish:** «dispensen de las actividades orales» (delivery q06) and «pareja de trabajo» in artwork captions (I-57) are for your Spanish review.
