# Proposal: short-week scheduling protection (for Mr. Bennett's authorization)

**Authorized by Mr. Bennett and built in C8 (Nov 25, 2026)**, see `../C8_INTEGRATION_REVIEW.md`: parts 1, 2, 4 and 5 as written; part 3 stores recovery by lesson key in `lessons.json` (`kind`, `ifFolded`) instead of a dated override, because fall 2026's dates have passed. Still: no pacing, assignment, due date or requirement changes. *Original proposal text follows.* It builds on `SCHEDULING_REVIEW.md` (the facts) and issue I-34. Each part can be authorized on its own.

## Why
The pacing guide has five planned days a week. A 90-minute class holds at most three, so when a group meets only once in a week, two planned days fold (the planner drops plain days first and keeps SPEECH and "due" days). In 2026–27 that happens four times:

| Group | Week | Folded | What is lost |
| --- | --- | --- | --- |
| Fall odd | 4 | w04d4, w04d5 | Two research work days and the teacher source check (college: annotated bibliography check) |
| Spring odd | 6 | w06d4, w06d5 | Challenges and legacy slides; storytelling (two draft concept lessons) |
| Fall odd | 10 | HS: w10d1, w10d5 · college: w10d4, w10d5 | HS: full rehearsal with props (a draft concept lesson) and the finish-speeches/reflection day. College: two of the four demonstration speech days |
| Spring even | 12 | w12d4, w12d5 | Finish narrative speeches and makeups; reflection |

## 1. Three kinds of planned work
The protection differs by kind. **Mr. Bennett sets the kind**; the software never guesses it from wording (the same rule as agenda activity types).

| Kind | What it is | Examples now | If its day folds |
| --- | --- | --- | --- |
| **Flexible instructional content** | Explanations and digital concept lessons that can be met another way | All 47 concept lessons; "Storytelling: watch… and add a story" (the teaching part) | Offer it as an **optional review** in a nearby class for that group only. Never a required task, never an extra objective check, never blocking. |
| **Essential learning activity or checkpoint** | Work students must do in class, or a teacher check | Research work days; "Source check with the teacher"; "Annotated bibliography check"; "Academic Integrity slide check"; outline work day; any day marked due | **Recover it** on a named class for that group: a short "also today" note in Today's Lesson and the substitute plan; the requirement and due date are unchanged. |
| **Protected performance** | Speech days (SPEECH in the pacing guide) | Every unit's speech days and makeups | Never folded silently: the Schedule Health report shows the lost speech time and capacity, and Mr. Bennett decides (a makeup block or a calendar change). |

Data: an optional field per planned day in `lessons.json`, `kind: "flexible" | "essential" | "performance"`, set in the Lesson Manager (lesson editor), like `agendaTypes`. SPEECH days are already known from pacing; for the rest, the report lists **candidates** from the wording for him to confirm (shown as "suggested", never applied).

## 2. Optional concept fallbacks (flexible content)
`data/learn/index.json`: an optional, per-group fallback on a placement, written as a **lesson key, never a date**:

```json
{ "lesson": "u3-challenges-legacy", "key": "w06d4", "kind": "initial", "order": 1, "ifFolded": { "spring odd": "w07d1" } }
```

Proposed fallbacks (Mr. Bennett confirms each):

| Lesson | Folds for | Offered on | Class | Known minutes there (HS / college) |
| --- | --- | --- | --- | --- |
| u3-challenges-legacy (w06d4, 8 / 10) | Spring odd | w07d1 key → **Wed Feb 17** | presentation aids, references work, rehearsal round 1 | 28 / 35 now |
| u3-true-stories (w06d5, 7 / 9) | Spring odd | w07d1 key → **Wed Feb 17** | same class | with both reviews: 43 / 54 |
| u4-demo-rehearsal (w10d1, 8 / 10) | Fall odd, **high school only** (college meets w10d1) | w09d5 key → **Thu Oct 15** | practice with props, the last class before speeches | 18 / 20 now; 26 / 30 with the review |

Behaviour: in that group's class, Today's Lesson shows the lesson as an **optional review** step ("From a short week: optional"), after the class's own concept lessons. It adds **no checklist task, no objective check** and blocks nothing; a finished practice record still counts as the lesson's (same placement id). Both spring reviews together would put the college known estimate at 54 of 90, above the advisory line, which is why they stay optional and are never counted as required instruction. Other groups are unaffected.

Validation: the fallback key must exist and be taught for that group (else an error); the fallback must not be a performance day (error) or an essential day (warning); a fallback on a group that does not fold is a warning (no effect).

## 3. Essential activity recovery
Proposed for **fall odd** (Mr. Bennett confirms; dates come from the schedule engine for that group):

| Folded | Recover on | Why that class | Known minutes there |
| --- | --- | --- | --- |
| w04d4 research work day | **Wed Sep 16** (w05d3 evidence + w05d4 outline work day) | lightest week-5 class before the outline is due; research feeds the outline | 19 |
| w04d5 research + teacher source check (college: annotated bibliography check) | **Wed Sep 16 or Thu Sep 17** (w05d5) | the check stays before the outline is due; Thu holds only the w05d5 work | 19 / 10 |

Mechanism: a Lesson Manager entry for that group, stored with the classroom overrides as a new type `recover` (`{ "date", "groups": ["odd"], "type": "recover", "keys": ["w04d5"], "note", "added" }`). It never shifts pacing (unlike a closure), never changes journal numbers, and shows "Also today (short week): Research work day; source check with the teacher" in Today's Lesson, the weekly print, the substitute plan and Quick Teach. Requirements and due dates are unchanged.

## 4. Protected performances
| Group | Unit | Speech classes | Lost | Options for Mr. Bennett |
| --- | --- | --- | --- | --- |
| Fall odd (both pathways) | 4, demonstration | 1 (Mon Oct 19) instead of 2 | HS: w10d5; college: w10d4, w10d5 | Makeup speeches at the start of **Mon Oct 26** (the Unit 5 launch, w11d1–w11d2), shortening that launch; or a calendar change |
| Spring even (both) | 5, narrative | 1 (Tue Mar 30) instead of 2 | w12d4, w12d5 | Makeup speeches at the start of **Tue Apr 6** (the Unit 6 launch, w13d1–w13d2, already 41 / 48 known); or a calendar change |

Capacity is a warning, never a rule: with the class size and minutes per speaker in the Lesson Manager's planning settings, the report says how many speakers fit in the speech classes (90 minutes less the journal, with changeover). Nothing here changes speech requirements or time limits.

## 5. Instructional Schedule Health report (read-only, Lesson Manager)
A new tab, **Schedule health**, for each semester × group × pathway:

1. **Folded planned days**, with their kind (set or suggested) and what they contain.
2. **Missed checkpoints**: essential days and due days that fold, or that fall on a closure.
3. **Reduced presentation opportunities**: speech classes per unit compared with the plan, and the capacity estimate from the planning settings.
4. **Concept lessons not met** by a group, and whether a fallback covers them.
5. **Potential recovery dates**: the next classes in the same unit, before the next due or speech day, ordered by known minutes (lightest first), each with its known minutes and existing agenda.
6. **Heavy classes**: known estimates above the advisory line (for example w13d1–w13d3 at 49 / 58).

Rules: read-only (it never writes pacing, lessons, overrides or student data); built only from `weekPlan`/`SLSchedule`, `lessons.json`, the checklist core (approved assessments), `SLLearn.core.meetingTiming` and the planning settings; printable; English and Spanish labels; teacher view only. Tests: a fixture calendar with a one-class week, a closure and a speech week, checking each section, and that nothing is written.

## Estimated effort (if authorized)
| Part | Work |
| --- | --- |
| 1. Kinds (`lessons.json` field, editor, validation) | small |
| 2. Optional concept fallbacks | small: `forMeeting`, manifest validator, Lesson Manager display, tests |
| 3. Recovery entries (`recover` override) | medium: overrides, Today, print, substitute plan, Quick Teach, tests |
| 4–5. Schedule Health report | medium: one read-only view and its tests |

## Questions for Mr. Bennett
1. Authorize the three optional fallbacks (Feb 17, Feb 17, Oct 15), all, some or none?
2. Fall odd research recovery: Sep 16 for the work day, and Sep 16 or Sep 17 for the source check?
3. Fall odd demonstration and spring even narrative makeups: Oct 26 and Apr 6, or a calendar change?
4. Build the kinds field and the Schedule Health report now, or after the pilot?
