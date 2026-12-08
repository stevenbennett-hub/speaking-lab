# Speaking Lab: development preview preview-u1-ta6.3.2 (Dec 8, 2026)

**Storage-isolation correction (authorized Dec 8).** This release is preview-u1-ta6.3 (tested, never published) plus one correction: the preview now fails closed. It replaces preview-u1-ta6.3.1 (never published), which missed one case: a configuration file containing only `null`.
- The preview shares its web address's origin with the student site. If its configuration is missing, malformed, unreachable or invalid, or if its separate storage can't be set up and verified, the preview now stops before opening the course and shows a message in English and Spanish with **Try again**. Before, it could start with the student site's saved progress.
- Saved progress, settings and teacher authorization are read only after the preview's separate storage is verified. Students' real progress, preview progress and Master Tester progress stay apart.
- A configuration file that contains only `null` (or any other value that isn't a preview configuration) stops startup like any other invalid configuration. As a final check, the course never starts at the preview address unless the separate storage is confirmed.
- Nothing clears browser storage. The student site works exactly as before.

Everything below is unchanged from preview-u1-ta6.3: preview-u1-ta6.2g plus the corrections accepted on Dec 7. Module 1 content that is still awaiting the instructor's acceptance shows here as a draft, as before.

**Teacher-authorized completion:**
- The teacher's panel on a SkillScore Challenge now reads "Teacher: mark this lesson complete".
- Students see "Teacher-authorized completion — proficiency pending" and "Complete; badge still to earn."
- An authorized lesson is complete, but never counts as proficiency, never earns a badge and is not credit in the Module Learning Score.

**Retired SkillScore lock wording:** My Learning Journey, the Challenge's teacher note and the "Challenge didn't load" message no longer say that a lower score stops a student from going on. SkillScore 80 still completes a lesson.

**Classroom Orientation progress:** complete when the eight core Readiness situations are done (or with a teacher's accommodation), the same everywhere progress is shown.

**The Art of Listening:**
- "How this lab counts" explains participation, completion, mastery, teacher authorization and the badge before students begin.
- Seven activities keep a first score and a best counted score; 80% on a counted try masters one.
- A same-day retry after the answers are shown is practice; a new try on a later day counts. Nothing locks permanently.
- Barriers counts Round 1; Three Levels counts each item's first answer.
- Active Listener comes from the counted final-challenge score. A badge earned before this change is kept.

**Teaching Guide:** the teacher-authorization wording and short notes on orientation completion and the Listening Lab.

**Not in this release:** no new artwork, no new narration, no calendar or pacing change, and no assessment bank presented as approved.

**Spanish:** the new strings (including the stop message) are machine drafts; fluent review is still pending.
