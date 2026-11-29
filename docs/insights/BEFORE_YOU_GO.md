# Before You Go: Canvas exit tickets (proposal, Nov 28, 2026)

**Status:** a proposal. Nothing is connected to Canvas and nothing is collected.
- **The pilot ticket** is delivered to Mr. Bennett privately. Graded items and answer keys never enter this public repository, the site, previews, kits or archives; a test checks this.
- **This document and the plan** hold coverage only.

## Rules (Mr. Bennett, Nov 28)

**One ticket per class meeting:**
- **One ticket per actual class meeting,** not one per concept lesson. A 90-minute block often teaches two or three planned days.
- **Meetings come from the site's own planner** for each semester, group and pathway. Folded and combined days are handled exactly as Today's Lesson handles them.
- **The plan is generated:** `before-you-go-u1-plan.json`, by `node tools/insights/exit-ticket-plan.mjs`, which is tested with `--check`.

**Questions:**
- **Three questions totaling five points** to start (Mr. Bennett, Nov 28): about 3–4 minutes, low-stakes. The draft split is 2 (application), 1 (conceptual), 2 (real-world application).
- **New questions,** written for the day's objectives and pathway. They are never copied from the practice banks, knowledge checks, the Unit Review quiz, Take It With You or the private formal assessments.
- **Real-world application:** at least one question per ticket applies the idea to an unfamiliar, everyday situation (`type: transfer`).
- **High school and college stay separate.** The college version includes a college objective.

**Grading:**
- **Canvas is authoritative** for submissions and grades. There is no grade sync and none is claimed.
- **Exit tickets are graded evidence**, independent of SkillScore. They never grade reading speed, supports used, confidence, feedback or personal disclosure.
- **Accommodations apply** as usual.

## Coverage rule (generated; a starting point)

**Objectives:**
- Every concept lesson taught in the meeting gets at least one question, up to three lessons.
- Spare questions go to the earliest lesson of the meeting.
- Objectives rotate: the first essential objective not yet assessed in that group's earlier meetings comes first.

**Pathways and question types:**
- College tickets use the earliest lesson's college objective for question 1.
- Question 3 is the real-world application question.

**Gaps and non-ticket days:**
- Objectives taught but not assessed are listed for each meeting, so the gaps are visible. Guided Learning, SkillScore, the Unit Review and the formal assessment still cover them.
- Meetings with no new concept lesson (speech and work days) have no ticket by default.

**Repeated lessons:** a concept lesson met again in a later class (the fall "Getting started" class and the next class share w01d1) is an optional review there. It gets no question, because its ticket was in the first class.

**Unit 1 in practice (from the plan):**
- In spring, both groups' first meeting covers w01d1–w01d3, with three lessons and three questions. The pilot ticket is written for this meeting.
- In the fall, the Getting started class has its own ticket on Respectful Audience, so the next class's ticket covers the new lessons only.

## Question types (shared with Learning Insights)

| Type | What it measures | Example |
| --- | --- | --- |
| `recall` | Knowledge and recall of a term or fact | Which word names the reply a listener sends back? |
| `conceptual` | Understanding of how an idea works | Which example best shows that communication is transactional? |
| `application` | Using the idea in an academic or classroom situation | The best audience response when a classmate pauses during a speech |
| `transfer` | Using the idea in an unfamiliar real-world situation (work, family, community, online…) | Explaining a misunderstanding at a noisy family party |

**Caution:** a correct transfer answer shows a student can apply the idea to a *described* situation. It is **never** evidence of what the student does outside class.

## Instructor workflow (manual first)

1. **Review the ticket.** Approve both languages and both pathways. Points: five per ticket (decided Nov 28).
2. **Build it in Canvas.** Create the ticket as a New Quiz in each section by hand, with English and Spanish shown together in each question (decided Nov 28), so no language choice is recorded or inferred.
3. **Optional: link it.** A Canvas link field in the Lesson Manager would store **only** the link the teacher pastes, never a credential. That needs approval before it's built.
4. **Test export packages first.** Exportable Canvas packages (QTI) only after a test import in a sandbox course in the district's actual quiz engine.
5. **Learning Insights later.** It uses a de-identified export only after Mr. Bennett has examined a safe test export and the district has approved the workflow. **No importer is built before then.**

## Your Voice Matters stays separate

It is an optional, **ungraded** Canvas survey. Confidence and feedback questions never go on the graded ticket. Who sees responses, and whether names are attached, depends on the actual Canvas survey settings. Students are told this plainly, and anonymity is never promised until the setting is verified.
