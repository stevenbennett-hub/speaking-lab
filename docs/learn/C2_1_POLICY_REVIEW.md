# C2.1 Respectful Classroom Communication: policy review before integration (Nov 25, 2026)

**Resolved (L6, Nov 25, 2026):** ChatGPT's corrected package (`u1-respectful-audience` 0.1.1) fixes c03 and c09 in both languages; it matches the policy (tested in `tests/learn-c21.test.mjs` and `tests/classroom-policy.test.mjs`, which now scans every lesson file). Mr. Bennett authorized the w01d1 placement. Integrated as a draft; see the addendum at the end.

**Original status:** received from ChatGPT (`speaking-lab-C2.1-handoff.zip`, lesson `u1-respectful-audience` v0.1.0, draft, with a *proposed* w01d1 placement). **Not integrated.** Mr. Bennett's brief says the package must receive the authorized classroom-policy corrections before integration, Claude doesn't write replacement curriculum, and the README says the w01d1 placement needs instructor authorization. Nothing from the package is in `site/`.

## What conflicts with the classroom technology policy
Checked against `docs/CLASSROOM_TECHNOLOGY_POLICY.md` (every string mentioning phones, earbuds, headphones, computers, laptops, devices or screens):

| Where | Text now | Problem | Suggested correction (policy wording) |
| --- | --- | --- | --- |
| card c03, `body.en[0]` | "Phones are checked in when you enter class." | Phones are surrendered at the school's security screening, not checked in at the classroom | "Your phone stays with school security from when you enter Wyandotte High School until the end of the day." (or the policy's sentence: "Students surrender their cell phones during the security screening when entering Wyandotte High School…") |
| card c03, `body.es[0]` | "Los teléfonos se entregan al entrar al aula." | Same | Mr. Bennett's Spanish: "Los estudiantes entregan sus teléfonos celulares durante el proceso de revisión de seguridad al ingresar a la escuela. Se les devuelven al finalizar la jornada escolar." |

**Consistent already:** "During speeches, put away earbuds and headphones, and close your laptop… Approved accommodations still apply." (c03); the check option "Open your laptop and search while the speaker talks" (a wrong answer, c06); the takeaway "devices away unless an accommodation applies" (c09).

**Optional, for completeness:** c03 could add that earbuds stay put away all class unless an accommodation requires them or the teacher permits an instructional activity (never music), matching Course Essentials.

## Before integration
1. ChatGPT revises c03 (both languages) as above, or Mr. Bennett authorizes Claude to apply exactly those two sentence replacements.
2. Mr. Bennett authorizes (or changes) the proposed placement `u1-respectful-audience@w01d1` (`initial`, order 1). w01d1 is the welcome and site-orientation day; check the opening-day time budget (the lesson estimates 7 / 9 minutes).
3. Claude then integrates: lesson file by id, the placement, updated test expectations (the README lists four baseline tests that assert the exact placement set and validator file count), the regenerated narration inventory, and browser checks. Everything stays draft.

## Addendum: C2.1 (0.1.1) and C2.2 integrated (L6, Nov 25, 2026)
**C2.1, Respectful Classroom Communication (`u1-respectful-audience` 0.1.1).**
- Copied unchanged by id; card ids c01–c09 and draft statuses kept. Placement `w01d1` (initial, order 1) added after the existing placements, authorized by Mr. Bennett. No objective check. 8 / 9 cards, 7 / 9 minutes.
- Policy: c03 now says phones are surrendered at the security screening, earbuds stay away unless an accommodation or teacher permission for an instructional activity (never music or unrelated media), and computers are closed during speeches unless an accommodation requires them; c09's takeaway matches. Spanish matches.
- Five baseline assertions updated transparently (exact placement set ×2, the draft set and file inventory of the production artifact ×2, validator file count). 6 new tests.

**C2.2, Transactional Communication (`u1-transactional-communication`) and Communication Barriers and Feedback (`u1-communication-barriers`), 0.1.0.**
- Copied unchanged by id, with the original English and Spanish model diagram (`media/learn/u1-transactional-communication/model.{en,es}.svg`). Placements `w01d2` and `w01d3` (initial, order 1) merged after C2.1, authorized by Mr. Bennett. The two objective-check days merged without replacing the others; their `objectivesRev` match today's objectives.
- Preserved: the pacing (Read Ch. 1, section 1.3; the communication-model video and diagram labeling; the back-to-back drawing exercise), the Communication Model Lab (`mlab`, the lesson's lab card), and the chapter assignment (shown once, from pacing; the lessons add only optional chapter links).
- The lessons' learning objectives are the day's objectives word for word.
- The same five baseline assertions updated for the new lessons and media, plus the narration inventory count. 6 new tests; browser checks in `learn_l6.py` (diagram loads in both languages, drafts hidden from students).

**Narration inventory.** Regenerated: 240 scripts (120 English, 120 Spanish). The 88 C2.2 rows match ChatGPT's snapshot exactly. A tool fix in this package: run without file names, `--scripts` also read the placeholder examples in `docs/learn/examples/`, so the C1.2 inventory (and ChatGPT's C2.2 snapshot, made with the same tool) had 26 placeholder rows for `u6-understanding-persuasion` and 24 rows for the `u6-schema-features` example. The tool now reads only `site/data/learn/`, and a test compares the committed inventory with its output.

**For review (not changed):** see `docs/learn/review/issues.json`. Most important: the first class meeting often combines w01d1, w01d2 and w01d3 (three concepts, 23 / 29 minutes, about 35 / 41 of 90 known with the journal and checks); C2.1's objective isn't among w01d1's daily objectives; the w01d1 placement also appears on the week-0 "Getting started" class.

