# Classroom technology policy (phones, earbuds, computers)

**Status:** set by Mr. Bennett on Nov 25, 2026. This is the source of truth for every place The Speaking Lab mentions phones, earbuds, headphones or computers. The English and the Spanish sentences marked "Mr. Bennett" are his wording; other Spanish is a draft translation, pending review like all Spanish.

## The policy
**Cell phones.** Students surrender their cell phones during the security screening when entering Wyandotte High School through the metal detectors. Students do not have access to their phones during the school day. Phones are returned when students leave at the end of the day.
*Teléfonos celulares (Mr. Bennett): Los estudiantes entregan sus teléfonos celulares durante el proceso de revisión de seguridad al ingresar a la escuela. Se les devuelven al finalizar la jornada escolar.*

**Earbuds and headphones** remain put away throughout the class period unless:
- their use is necessary to meet an approved student accommodation; or
- the teacher explicitly grants permission for an instructional activity, such as listening to narrated objectives, digital note cards, vocabulary pronunciation or other approved educational content.

Permission for an instructional activity is not permission to listen to music or unrelated media. During student speeches and classroom discussions, earbuds and headphones are put away unless an approved accommodation requires them.
*Audífonos (Mr. Bennett): Deben permanecer guardados durante toda la clase, excepto cuando sean necesarios para cumplir con una adaptación autorizada o cuando el profesor otorgue permiso para una actividad educativa, como escuchar la narración de una lección. El permiso para utilizar audífonos durante una actividad educativa no autoriza escuchar música ni otros contenidos ajenos a la clase.*

**Classroom computers.** Students use district-issued computers for instructional purposes. Computers remain closed during student speeches unless an approved accommodation requires their use.
*Computadoras (Mr. Bennett): Deben permanecer cerradas durante las presentaciones, salvo cuando una adaptación autorizada requiera su uso.*

## Purposeful use of technology (student-facing, Course Essentials)
Technology is a tool for learning, not a distraction from learning. Your district-issued computer should be used for activities directly related to the current learning objectives and assigned classroom tasks. Earbuds and headphones must remain put away unless the teacher grants permission or their use is necessary to meet an approved accommodation. When permission is granted, earbuds may be used to listen to instructional narration, practice academic vocabulary and pronunciation, watch assigned instructional videos, or participate in teacher-approved learning activities. Permission does not extend to watching unrelated videos, listening to music, browsing social media, gaming or consuming other media unrelated to the current classroom task. During student speeches and classroom discussions, give your attention to the people communicating with you, while respecting approved accommodations. Before using technology, ask yourself: Is what I am doing helping me accomplish today's learning objective?

**Near narration controls:** "Use earbuds with teacher permission." / "Usa audífonos con el permiso del profesor." Shown once per lesson, beside the first card that has a playable recording, not on every card.

## Where it appears, and what was corrected (Nov 25, 2026)
| Place | Before | Now |
| --- | --- | --- |
| Instructor Playbook classroom expectations (`site/data/playbook/classroom.json`, printed in substitute plans) | "Personal phones are checked in when students enter the room." · "No earbuds or headphones during speeches." · "Close laptops during student presentations." | Phones surrendered at the school's security screening and returned at the end of the day; earbuds put away all class (accommodation or teacher permission for instruction; never music); put away during speeches and discussions; computers instructional and closed during speeches unless an approved accommodation requires them (9 expectations) |
| Unit 1 substitute general notes (`unit-1.json`) | "close them when someone is speaking" | Closed during student speeches unless an approved accommodation requires them; earbuds away unless the plan lists an approved activity or an accommodation requires them |
| Respectful Audience Lab: "Close your computer" | Open with teacher permission "for a class task or an accessibility need"; "A computer your teacher has approved for notes, feedback, or accessibility is allowed." | Closed during speeches unless an approved accommodation requires its use; a computer needed for an approved accommodation is always allowed |
| Respectful Audience Lab: "No earbuds or headphones" | About speeches only | Adds: at other times earbuds stay put away unless the teacher gives permission for a learning activity (for example a narrated lesson); never music or unrelated media |
| Respectful Audience Lab: Spot the distraction (captions laptop) | "Your teacher authorized this computer for an accessibility purpose." | "This computer is part of an approved accommodation, which is always allowed." |
| Respectful Audience Lab: mastery check "When may a student computer be open during speeches?" | Correct answer: "Only when the teacher authorizes it for an instructional or accessibility purpose" | Correct answer: "Only when an approved accommodation requires its use"; feedback updated in both languages |
| Respectful Audience Lab: technoference fix, classroom norms note | "unless the teacher authorizes use" | "unless an approved accommodation requires them / its use" |
| Course Essentials → Classroom expectations | No technology section | New "Purposeful use of technology" card (phones, computers, earbuds, permitted uses, the self-check question) |
| Narration player (L4) | — | The earbud reminder above |

**Already consistent (unchanged):** the six audience expectations (stay seated, close your computer, no earbuds or headphones during speeches…), Today's Lesson speech-day line, the Story Builder "Being a great audience" list, the Respectful Audience agreement and presentation checklist, and every accommodation statement ("approved accommodations always come first").

**Not changed (not policy statements):** debate and persuasion examples about phones in schools (for example "Should phones be allowed in class? Take a side.") are topics for argument, not classroom rules.

**C2.1 Respectful Classroom Communication** (0.1.1, integrated as a draft in L6) and **C2.2 Communication Barriers and Feedback** (card c03: "Watching unrelated media on a school computer divides attention.") follow this policy. `tests/classroom-policy.test.mjs` now scans every concept lesson file for the old phone wording.

## Flagged for review (nothing regenerated)
- **Beyond the Podium, Episode 1 video** (`site/media/btp/ep1/`): the opening shows a student holding a phone in class, and the episode's technoference discussion asks about it ("Does the presence of a phone…"). Students at Wyandotte don't have phones during the day. The scene still works as a general technoference example, but Mr. Bennett should decide whether to keep it, add a note, or change the scene. No video or audio was regenerated.
  - **Resolved (Mr. Bennett, Nov 25, 2026):** keep the video and its media unchanged. His bilingual note is added to the technoference stage (`site/data/btp/episode-1.json`) as a transfer question: "This fictional scenario takes place in a school with different cell phone rules. At Wyandotte, students do not have access to their phones during the school day. How might unrelated videos, music or other media on a school computer create a similar communication problem?" (Spanish as given). Tested in `tests/slice10.test.mjs`.
- **C2.1 Respectful Classroom Communication:** the original 0.1.0 card c03 said phones were checked in when students entered class. **Resolved:** ChatGPT's 0.1.1 uses the policy wording in both languages (integrated in L6). See `docs/learn/C2_1_POLICY_REVIEW.md`.
- **Course welcome video** (`site/media/welcome.mp4`) and its captions: no phone, earbud or computer statements found.
- **Narration recordings:** none exist. No narration script mentions phones, earbuds or computers, so no script revision changed.
