# Scheduling review: folded days and class time (Units 2–6)

**Nov 25, 2026 (C4/C5 integration; updated for C6/C7).** For Mr. Bennett's decision (issue I-34). **No pacing was changed**, and no placement was moved. Measured with the site's own planner (`weekPlan` in `index.html`, the same code as Today's Lesson) through `tests/tools/learn-lib.mjs` and in the browser.

## Why a planned day "folds"
The pacing guide has five planned days a week. Each period group meets in 90-minute blocks, and the planner puts **at most three planned days in one block**. When a group has only one class in a week, two planned days have nowhere to go. The planner drops ("folds") them from the end of the week, **plain days first**; days marked SPEECH or "due" are kept if possible. The classic pacing page already shows a folded day under **Short week** ("Not enough class time this week. Fit these into…"), and Today's Lesson never shows it.

Because "due" can differ by pathway, high school and college can fold different days in the same week.

## Every folded planned day, 2026–27
| Group | Week (one class) | High school folds | College folds | What is lost |
| --- | --- | --- | --- | --- |
| Fall odd | 4 (Thu Sep 10) | w04d4, w04d5 | w04d4, w04d5 | Both **research work days**, including the teacher **source check** (college: annotated bibliography check) |
| Fall odd | 10 (Mon Oct 19) | **w10d1**, w10d5 | w10d4, w10d5 | HS: the full rehearsal with props (**u4-demo-rehearsal**) and the finish-speeches/reflection day. College keeps w10d1 (preparation outline due) and loses two **speech days** |
| Spring odd | 6 (Mon Feb 8) | **w06d4**, **w06d5** | **w06d4**, **w06d5** | Challenges and legacy slides (**u3-challenges-legacy**) and storytelling (**u3-true-stories**) |
| Spring even | 12 | w12d4, w12d5 | w12d4, w12d5 | Finish speeches and makeups; reflection (no concept lesson; Unit 5, for later) |

Fall even has no folds. The three bold placements are the ones the C4 and C5 packages reported; the college differences and the week-12 folds were not in those reports.

*Correction made while checking:* the test helper that mirrors the planner used the unused spring pacing plan (`pacing.springWeeks`) for spring weeks 6–8. The site never uses it (`isSpringPlan()` returns false), so the helper now matches the site. Only the college fold in spring week 6 changed (now w06d4 and w06d5, as on the site).

## The three folded concept lessons
| Lesson | Group | Its week | Nearest suitable class | Known minutes there now (HS / college) | With the lesson as an optional review |
| --- | --- | --- | --- | --- | --- |
| u3-challenges-legacy (w06d4, 8 / 10 min) | Spring odd | Feb 8 holds w06d1–w06d3 (three lessons, 36 / 43) | **Wed Feb 17** (w07d1–w07d3: presentation aids, references work, rehearsal round 1); slides are still being built | 28 / 35 | 36 / 45 |
| u3-true-stories (w06d5, 7 / 9 min) | Spring odd | same | **Wed Feb 17**, with the lesson above | 28 / 35 | 43 / 54 (both) |
| u4-demo-rehearsal (w10d1, 8 / 10 min) | Fall odd, high school | Oct 19 is a speech day | **Thu Oct 15** (w09d5, practice with props), the last class before speeches | 18 / 20 | 26 / 30 |

All three lessons keep their placement for the other groups, which meet them on their planned day.

## Options (for Mr. Bennett; nothing is built or changed)
1. **Teacher-assigned review, no software change (available now).** On the nearest suitable class above, Mr. Bennett tells the folded group to open the lesson (from the Lesson Manager or the lesson link, once approved) as optional review or homework. The pacing page's existing "Short week" note already asks students to fit folded items in. *Cost:* nothing to build; students in that group get no Today step or checklist task for it.
2. **"Short-week review" placements (small software change; needs authorization).** Add an optional, per-group fallback to a placement in `data/learn/index.json`, for example `"ifFolded": {"spring odd": "w07d1"}` (a lesson key, never a date). Today's Lesson would then offer the lesson as an **optional review step** in that class, for that group only: no checklist requirement, no objective check, never blocking. Mr. Bennett chooses each fallback in the Lesson Manager. *Cost:* a few hours with tests; it touches `forMeeting` and the manifest validator only.
3. **Calendar or pacing adjustment (Mr. Bennett only).** For example, give the folded group a second class that week or move a planned day. Not recommended for these three: it would change pacing for a draft lesson. Not done.

Not recommended: moving a lesson to another planned day for everyone (it would leave its own objective for every group), or deleting the placement (it would remove coverage for the three groups that meet it).

## Fall odd research work days (week 4)
Fall odd meets once in week 4 (Thu Sep 10), which holds the three teaching days (w04d1–w04d3: Gale deep dive, APA references, oral citations; 35 known HS minutes). Both research work days fold, and with them the teacher source check (college: annotated bibliography check). The group's week-5 classes are Mon Sep 14 (w05d1–w05d2, 31 known), Wed Sep 16 (w05d3 + the w05d4 outline work day, 19 known) and Thu Sep 17 (w05d5, 10 known).

Options, without changing pacing:
1. **Use the lighter week-5 classes (recommended to consider).** Hold the source check and research catch-up on Wed Sep 16 or Thu Sep 17, which carry the least known time. The outline work day still happens. Mr. Bennett can note this for fall odd in the Lesson Manager (agenda or override note); no software change.
2. **Assign research time outside class** for fall odd only, with the source check at the next class.
3. **A calendar adjustment** (only Mr. Bennett).

No concept lesson is placed on a work day in any unit, so none of this affects the digital lessons.

## Units 3 and 4: class time, both semesters and both groups
Known estimates only (concept lessons as delivered, objective checks about 1 minute each, journal 10 minutes); Stand & Share and the agenda's own work (slides, rehearsals, props practice) have no estimates yet. Advisory line: 45 of 90.

| Semester · group | Class | Planned days | Concept lessons (HS / college min) | Checks | Known of 90 (HS / college) |
| --- | --- | --- | --- | --- | --- |
| Fall Odd | Mon Sep 21 | w06d1, w06d2, w06d3 | Informative foundations 8 / 10 · Speech openings closings 9 / 12 · Roots achievements 7 / 9 | 2 | **36 / 43** |
|  | Thu Sep 24 | w06d4, w06d5 | Challenges legacy 8 / 10 · True stories 7 / 9 | 2 | **27 / 31** |
|  | Mon Sep 28 | w07d1, w07d2 | Presentation aids 9 / 12 | 1 | **20 / 23** |
|  | Wed Sep 30 | w07d3, w07d4 | Rehearse revise 7 / 9 | 1 | **18 / 20** |
|  | Thu Oct 1 | w07d5 | — | 0 | **10 / 10** |
|  | Mon Oct 5 | w08d1, w08d2, w08d3 | — | 0 | **10 / 10** |
|  | Thu Oct 8 | w08d4, w08d5 | — | 0 | **10 / 10** |
|  | Mon Oct 12 | w09d1, w09d2 | Delivery methods 8 / 10 · Concrete directions 7 / 9 | 2 | **27 / 31** |
|  | Wed Oct 14 | w09d3, w09d4 | Plan process 9 / 11 · Step visuals 8 / 10 | 2 | **29 / 33** |
|  | Thu Oct 15 | w09d5 | Props and speaking 7 / 9 | 1 | **18 / 20** |
|  | Mon Oct 19 | w10d2, w10d3, w10d4 | — | 0 | **10 / 10** |
| Fall Even | Tue Sep 22 | w06d1, w06d2 | Informative foundations 8 / 10 · Speech openings closings 9 / 12 | 2 | **29 / 34** |
|  | Wed Sep 23 | w06d3, w06d4 | Roots achievements 7 / 9 · Challenges legacy 8 / 10 | 2 | **27 / 31** |
|  | Fri Sep 25 | w06d5 | True stories 7 / 9 | 1 | **18 / 20** |
|  | Tue Sep 29 | w07d1, w07d2, w07d3 | Presentation aids 9 / 12 · Rehearse revise 7 / 9 | 2 | **28 / 33** |
|  | Fri Oct 2 | w07d4, w07d5 | — | 0 | **10 / 10** |
|  | Tue Oct 6 | w08d1, w08d2, w08d3 | — | 0 | **10 / 10** |
|  | Wed Oct 7 | w08d4, w08d5 | — | 0 | **10 / 10** |
|  | Tue Oct 13 | w09d1, w09d2, w09d3 | Delivery methods 8 / 10 · Concrete directions 7 / 9 · Plan process 9 / 11 | 2 | **36 / 42** |
|  | Fri Oct 16 | w09d4, w09d5 | Step visuals 8 / 10 · Props and speaking 7 / 9 | 2 | **27 / 31** |
|  | Tue Oct 20 | w10d1, w10d2, w10d3 | Demo rehearsal 8 / 10 | 1 | **19 / 21** |
|  | Wed Oct 21 | w10d4, w10d5 | — | 0 | **10 / 10** |
| Spring Odd | Mon Feb 8 | w06d1, w06d2, w06d3 | Informative foundations 8 / 10 · Speech openings closings 9 / 12 · Roots achievements 7 / 9 | 2 | **36 / 43** |
|  | Wed Feb 17 | w07d1, w07d2, w07d3 | Presentation aids 9 / 12 · Rehearse revise 7 / 9 | 2 | **28 / 33** |
|  | Thu Feb 18 | w07d4, w07d5 | — | 0 | **10 / 10** |
|  | Mon Feb 22 | w08d1, w08d2, w08d3 | — | 0 | **10 / 10** |
|  | Thu Feb 25 | w08d4, w08d5 | — | 0 | **10 / 10** |
|  | Mon Mar 1 | w09d1, w09d2 | Delivery methods 8 / 10 · Concrete directions 7 / 9 | 2 | **27 / 31** |
|  | Wed Mar 3 | w09d3, w09d4 | Plan process 9 / 11 · Step visuals 8 / 10 | 2 | **29 / 33** |
|  | Thu Mar 4 | w09d5 | Props and speaking 7 / 9 | 1 | **18 / 20** |
|  | Mon Mar 8 | w10d1, w10d2, w10d3 | Demo rehearsal 8 / 10 | 1 | **19 / 21** |
|  | Thu Mar 11 | w10d4, w10d5 | — | 0 | **10 / 10** |
| Spring Even | Tue Feb 9 | w06d1, w06d2, w06d3 | Informative foundations 8 / 10 · Speech openings closings 9 / 12 · Roots achievements 7 / 9 | 2 | **36 / 43** |
|  | Wed Feb 10 | w06d4, w06d5 | Challenges legacy 8 / 10 · True stories 7 / 9 | 2 | **27 / 31** |
|  | Tue Feb 16 | w07d1, w07d2, w07d3 | Presentation aids 9 / 12 · Rehearse revise 7 / 9 | 2 | **28 / 33** |
|  | Fri Feb 19 | w07d4, w07d5 | — | 0 | **10 / 10** |
|  | Tue Feb 23 | w08d1, w08d2 | — | 0 | **10 / 10** |
|  | Wed Feb 24 | w08d3, w08d4 | — | 0 | **10 / 10** |
|  | Fri Feb 26 | w08d5 | — | 0 | **10 / 10** |
|  | Tue Mar 2 | w09d1, w09d2, w09d3 | Delivery methods 8 / 10 · Concrete directions 7 / 9 · Plan process 9 / 11 | 2 | **36 / 42** |
|  | Fri Mar 5 | w09d4, w09d5 | Step visuals 8 / 10 · Props and speaking 7 / 9 | 2 | **27 / 31** |
|  | Tue Mar 9 | w10d1, w10d2, w10d3 | Demo rehearsal 8 / 10 | 1 | **19 / 21** |
|  | Wed Mar 10 | w10d4, w10d5 | — | 0 | **10 / 10** |

Highest: **36 HS / 43 college** when three lessons share a class (w06d1–w06d3; w09d1–w09d3). No Unit 3 or Unit 4 class is above the advisory line. Speech days (week 8, w10d2–w10d5), w07d2 references work, w07d4 revision and w07d5 final rehearsal keep no concept lesson.

## Units 5 and 6 (C6/C7): class time, both semesters and both groups
All fourteen new placements are taught in every group (no new folds). Known estimates as above (concept lessons as delivered, objective checks about 1 minute each, journal 10 minutes); the college column adds each lesson's college minutes.

| Semester · group | Class | Planned days | Concept lessons (HS / college min) | Checks | Known of 90 (HS / college) |
| --- | --- | --- | --- | --- | --- |
| Fall Odd | Mon Oct 26 | w11d1, w11d2 | Stories attention 8 / 10 · Choose story 8 / 10 | 2 | **28 / 32** |
|  | Wed Oct 28 | w11d3, w11d4 | Narrative arc 8 / 10 · Vivid details 8 / 10 | 2 | **28 / 32** |
|  | Thu Oct 29 | w11d5 | Narrative rehearsal 8 / 10 | 1 | **19 / 21** |
|  | Mon Nov 2 | w12d1, w12d2, w12d3 | — | 0 | **10 / 10** |
|  | Thu Nov 5 | w12d4, w12d5 | — | 0 | **10 / 10** |
|  | Mon Nov 9 | w13d1, w13d2 | Understanding persuasion 9 / 11 · Ethos pathos logos 12 / 15 · Debatable question 8 / 10 | 2 | **41 / 48** ⚠ college |
|  | Wed Nov 11 | w13d3, w13d4 | Claim arguments 8 / 10 · U2 credible sources 12 / 15 | 2 | **25 / 30** |
|  | Thu Nov 12 | w13d5 | Evidence map 8 / 10 | 1 | **19 / 21** |
|  | Mon Nov 16 | w14d1, w14d2, w14d3 | Sound reasoning 8 / 10 · Fallacies ads 8 / 10 · Persuasive slides 8 / 10 | 2 | **36 / 42** |
|  | Thu Nov 19 | w14d4, w14d5 | Counterargument 8 / 10 | 1 | **19 / 21** |
|  | Mon Nov 30 | w15d1, w15d2, w15d3 | Persuasive closing 8 / 10 · Persuasive rehearsal 8 / 10 | 2 | **28 / 32** |
|  | Thu Dec 3 | w15d4, w15d5 | — | 0 | **10 / 10** |
|  | Mon Dec 7 | w16d1, w16d2 | — | 0 | **10 / 10** |
|  | Wed Dec 9 | w16d3, w16d4 | — | 0 | **10 / 10** |
| Fall Even | Tue Oct 27 | w11d1, w11d2, w11d3 | Stories attention 8 / 10 · Choose story 8 / 10 · Narrative arc 8 / 10 | 2 | **36 / 42** |
|  | Fri Oct 30 | w11d4, w11d5 | Vivid details 8 / 10 · Narrative rehearsal 8 / 10 | 2 | **28 / 32** |
|  | Tue Nov 3 | w12d1, w12d2 | — | 0 | **10 / 10** |
|  | Wed Nov 4 | w12d3, w12d4 | — | 0 | **10 / 10** |
|  | Fri Nov 6 | w12d5 | — | 0 | **10 / 10** |
|  | Tue Nov 10 | w13d1, w13d2, w13d3 | Understanding persuasion 9 / 11 · Ethos pathos logos 12 / 15 · Debatable question 8 / 10 · Claim arguments 8 / 10 | 2 | **49 / 58** ⚠ college |
|  | Fri Nov 13 | w13d4, w13d5 | U2 credible sources 12 / 15 · Evidence map 8 / 10 | 2 | **25 / 30** |
|  | Tue Nov 17 | w14d1, w14d2 | Sound reasoning 8 / 10 · Fallacies ads 8 / 10 | 2 | **28 / 32** |
|  | Wed Nov 18 | w14d3, w14d4 | Persuasive slides 8 / 10 · Counterargument 8 / 10 | 2 | **28 / 32** |
|  | Fri Nov 20 | w14d5 | — | 0 | **10 / 10** |
|  | Tue Dec 1 | w15d1, w15d2 | Persuasive closing 8 / 10 | 1 | **19 / 21** |
|  | Wed Dec 2 | w15d3, w15d4 | Persuasive rehearsal 8 / 10 | 1 | **19 / 21** |
|  | Fri Dec 4 | w15d5 | — | 0 | **10 / 10** |
|  | Tue Dec 8 | w16d1, w16d2, w16d3 | — | 0 | **10 / 10** |
| Spring Odd | Mon Mar 22 | w11d1, w11d2, w11d3 | Stories attention 8 / 10 · Choose story 8 / 10 · Narrative arc 8 / 10 | 2 | **36 / 42** |
|  | Thu Mar 25 | w11d4, w11d5 | Vivid details 8 / 10 · Narrative rehearsal 8 / 10 | 2 | **28 / 32** |
|  | Mon Mar 29 | w12d1, w12d2 | — | 0 | **10 / 10** |
|  | Wed Mar 31 | w12d3, w12d4 | — | 0 | **10 / 10** |
|  | Thu Apr 1 | w12d5 | — | 0 | **10 / 10** |
|  | Mon Apr 5 | w13d1, w13d2, w13d3 | Understanding persuasion 9 / 11 · Ethos pathos logos 12 / 15 · Debatable question 8 / 10 · Claim arguments 8 / 10 | 2 | **49 / 58** ⚠ college |
|  | Thu Apr 8 | w13d4, w13d5 | U2 credible sources 12 / 15 · Evidence map 8 / 10 | 2 | **25 / 30** |
|  | Mon Apr 12 | w14d1, w14d2 | Sound reasoning 8 / 10 · Fallacies ads 8 / 10 | 2 | **28 / 32** |
|  | Wed Apr 14 | w14d3, w14d4 | Persuasive slides 8 / 10 · Counterargument 8 / 10 | 2 | **28 / 32** |
|  | Thu Apr 15 | w14d5 | — | 0 | **10 / 10** |
|  | Mon Apr 19 | w15d1, w15d2, w15d3 | Persuasive closing 8 / 10 · Persuasive rehearsal 8 / 10 | 2 | **28 / 32** |
|  | Thu Apr 22 | w15d4, w15d5 | — | 0 | **10 / 10** |
|  | Mon Apr 26 | w16d1, w16d2 | — | 0 | **10 / 10** |
|  | Wed Apr 28 | w16d3, w16d4 | — | 0 | **10 / 10** |
| Spring Even | Tue Mar 23 | w11d1, w11d2 | Stories attention 8 / 10 · Choose story 8 / 10 | 2 | **28 / 32** |
|  | Wed Mar 24 | w11d3, w11d4 | Narrative arc 8 / 10 · Vivid details 8 / 10 | 2 | **28 / 32** |
|  | Fri Mar 26 | w11d5 | Narrative rehearsal 8 / 10 | 1 | **19 / 21** |
|  | Tue Mar 30 | w12d1, w12d2, w12d3 | — | 0 | **10 / 10** |
|  | Tue Apr 6 | w13d1, w13d2 | Understanding persuasion 9 / 11 · Ethos pathos logos 12 / 15 · Debatable question 8 / 10 | 2 | **41 / 48** ⚠ college |
|  | Wed Apr 7 | w13d3, w13d4 | Claim arguments 8 / 10 · U2 credible sources 12 / 15 | 2 | **25 / 30** |
|  | Fri Apr 9 | w13d5 | Evidence map 8 / 10 | 1 | **19 / 21** |
|  | Tue Apr 13 | w14d1, w14d2, w14d3 | Sound reasoning 8 / 10 · Fallacies ads 8 / 10 · Persuasive slides 8 / 10 | 2 | **36 / 42** |
|  | Fri Apr 16 | w14d4, w14d5 | Counterargument 8 / 10 | 1 | **19 / 21** |
|  | Tue Apr 20 | w15d1, w15d2 | Persuasive closing 8 / 10 | 1 | **19 / 21** |
|  | Wed Apr 21 | w15d3, w15d4 | Persuasive rehearsal 8 / 10 | 1 | **19 / 21** |
|  | Fri Apr 23 | w15d5 | — | 0 | **10 / 10** |
|  | Tue Apr 27 | w16d1, w16d2, w16d3 | — | 0 | **10 / 10** |

Highest: **49 HS / 58 college** when w13d1, w13d2 and w13d3 share a class (fall even Tue Nov 10; spring odd Mon Apr 5): the two C1.2 lessons on w13d1 (21 / 26 min) plus Debatable Question and Claim and Arguments. Where only w13d1 and w13d2 share a class (fall odd Nov 9; spring even Apr 6): 41 / 48. These are the only Unit 5–6 classes above the advisory line (issue I-39). Speech days (w12d1–w12d4, w16) and the w13d4/w13d5/w15d1/w15d4 research and work days keep no concept lesson.

## Presentation time lost to folding (protected performances)
| Group | Unit | Planned speech days | Classes that hold them | Folded |
| --- | --- | --- | --- | --- |
| Fall odd, high school | 4 (demonstration) | w10d2–w10d5 | **1** (Mon Oct 19) instead of 2 | w10d5 (finish speeches, reflection) |
| Fall odd, college | 4 (demonstration) | w10d2–w10d5 | **1** (Mon Oct 19) instead of 2 | w10d4, w10d5 (college keeps w10d1, outline due) |
| Spring even, both | 5 (narrative) | w12d1–w12d4 | **1** (Tue Mar 30) instead of 2 | w12d4 (finish speeches, makeups), w12d5 (reflection) |

Every other unit and group has two speech classes. Options are in `SCHEDULING_PROTECTION_PROPOSAL.md`.
