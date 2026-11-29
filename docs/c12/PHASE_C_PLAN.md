# C12 Phase C plan: Unit 1 review, practice quiz, remediation, formal bank (draft, Nov 27, 2026)

Phase C begins after Phase B is delivered. Nothing here is approved, and nothing is deployed or generated.

## 1. Unit 1 Review (`#/review/u1`, replaces the Begin Unit Review prototype)

- **One page.** It reuses the seven lessons' objectives and SkillScore status: badges, objectives still needing evidence, and the cards to revisit.
- **Remediation.** For each lesson below 80, it links to the exact cards behind that lesson's missed objectives (from the record's question ids → `review` cards) and to that lesson's Challenge.
- **No new text about the lessons.** Every summary is drawn from the lesson files.

## 2. Unit 1 Practice Quiz (draft, public)

- **Size and coverage.** About 25 questions drawn from a separate quiz pool, never from the SkillScore banks, so memorizing a bank doesn't help. It covers all seven lessons, weighted by essential objectives.
- **Scoring.** A plain percentage, labelled as a practice percentage, not a grade. Several attempts are allowed, each with a different seeded selection and option order.
- **Feedback.** After submission: an explanation and a card link for every miss, and a remediation list per lesson.
- **Unit achievement ("Communication Essentials", as named in the roadmap).** It requires proficiency in the required lessons **and** at least 80% on the practice quiz. It never implies a formal test or speaking mastery.
- **Record.** It stores the quiz date, the best percentage and attempt ids only. The storage key is new (`speakup-unitquiz-v1`), included in backups.
- **G7.** The classic Unit 1 practice test stays in navigation until Mr. Bennett approves this quiz. It is then replaced and archived, never deleted. The practice final stays.

## 3. Formal assessment bank (private)

- **Not in this repository.** The repository is public. The formal bank is never in the repository, the client code or the preview packages.
- **How it is delivered.**
  - A separate private document sent directly to Mr. Bennett: a blueprint, about 40 items plus alternates, and an answer key.
  - It is checked against the practice pools so that no item is shared.
  - A test in this repository fails if any file contains a formal-bank marker.

## 4. Tests

- Unit tests:
  - the review resolver;
  - quiz pool validation (bilingual, objective-mapped, no overlap with the banks, answer-length audit);
  - deterministic selection;
  - the achievement rule.
- Browser checks:
  - EN/ES;
  - high school and college;
  - 200% zoom;
  - print.
- A privacy scan for the formal bank.
