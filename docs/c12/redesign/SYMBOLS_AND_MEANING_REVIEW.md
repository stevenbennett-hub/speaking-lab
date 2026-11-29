# Review: "What's in a Name? — Symbols and Meaning" (Module 1 handoff, Nov 28, 2026)

**Status:** reviewed only. Nothing was integrated, scheduled, renumbered or recorded. Implementation waits until Mr. Bennett has reviewed and approved the class meeting redesign (I-73) and decides the items in §5.

**Package:** `Speaking-Lab-M1-Symbols-and-Meaning-Handoff.zip`, 34 files. Contents: 10 cards (9 shared, 1 college), 10 vocabulary terms, a goal check, two scenarios, the four-word Symbol Lab, 22 SkillScore questions, an opening and a closing conversation, a 506-row narration inventory, 7 PNGs and 14 bilingual SVGs, teacher and pacing notes, and sources.

## 1. Academic accuracy: sound, with five small corrections
The core teaching is accurate and well matched to your philosophy:
- **The model.** Ogden and Richards' triangle: symbol, thought or reference, referent, with the dashed base for the imputed relation.
- **The lesson's main ideas.**
  - Denotation versus connotation.
  - The **dog** and **speech** examples (c10): the same conventional meaning, different associations from experience.
  - "Neither reaction changes the definition."
  - "No one is required to feel differently or share a painful experience."
- **The college extension.** It handles Saussure (the signified is a concept, not the object) and symbolic interactionism (Mead, developed and named by Blumer) correctly, and keeps the two frameworks apart.
- **Its caution about communication apprehension.** It says not to imply that anxiety is only a learned association. That matches how the Speech Anxiety lesson should treat it: communication apprehension has trait and situational sides. Keep that caution.

Corrections recommended before approval:
1. **c01 quotation.** "By any other name" is the familiar wording. The Folger text (and the Second Quarto and First Folio it follows) reads "by any other word." Keep your wording with a one-line note that editions vary, as SOURCES.md suggests.
2. **c02.** It defines a symbol as a learned (conventional) association, then says some images "resemble what they represent." Strictly, signs that resemble are *icons*, not symbols. Add "these are often called icons" so the definition stays consistent.
3. **SkillScore q08** ("slim" vs "skinny," body shapes). The concept is right, but body-size wording is a sensitive example for high school students. Swap it for a neutral pair, such as "inexpensive" vs "cheap" or "assertive" vs "pushy."
4. **c06 and the identity artwork.** The package itself flags the "soft é" wording and the eye-contact image (05) as reference-only. I agree. Use the corrected bilingual SVGs.
5. **Spanish.** Two items need a fluent reviewer:
   - "objetivo" vs "meta" in the goal check. Our terminology guide prefers "objetivo de aprendizaje."
   - "signo" vs "símbolo" in the vocabulary definitions.

## 2. Instructional sequencing: right order, one structural issue
The proposed order fits your sequence:

Respectful Classroom Communication (respect) → **Symbols and Meaning** (meaning is interpreted, so clarify and respect associations) → Transactional Communication (people send, receive and adjust through feedback).

Its takeaways card already bridges to the transactional model, and the speech example sets up Speech Anxiety (w01d4).

Two content notes:
- **The opening conversation ("Are We Ready?")** is about the word *ready*. That is a good misunderstanding, but it doesn't use **dog** or **speech**, the examples you called central. The same "ready" situation also appears in the scenario, in SkillScore q17 and in the college card, so students would meet it four times. Recommendation: rework the conversation around *speech* (Jordan excited, Maya worried) and keep "ready" for one scenario.
- **Overlap with Transactional Communication.** Its "Open the outline… which one?" example, and the draft scenario I wrote for finding 003, are also clarification misunderstandings. Keep Symbols focused on *associations and experience* and Transactional on *feedback and simultaneous sending*.

## 3. Technical compatibility: needs mapping, not a drop-in
- **Lesson id** `u1-symbols-and-meaning` is free. Card id c10 between c04 and c05 is valid: our validator checks the form and uses array order.
- **The biggest structural issue is objectives.**
  - **How it works now:** objectives and Check the Goal are kept per *planned day* (`lessons.json`, `objective-checks.json`), not per lesson. The new class meeting shows one goals screen per day.
  - **The problem:** this lesson would share a planned day with another lesson, so it would show that lesson's objectives, not its own.
  - **Recommendation:** a small engine change. When a planned day hosts more than one lesson, the goals screen uses each lesson's own `objectives`, which the lesson file already has. Check the Goal can then be keyed to the lesson.
  - This needs your approval because it changes the "objectives come from lessons.json" rule.
- **Content schema:** convert the handoff's card text and `asset` fields into our card and `image` format. The localized SVGs use our existing per-language image rows (the C9.1 method, with hashes and metadata).
- **Interactions:**
  - The goal check has three options and no option ids. Make it four with ids, to the 007A standard.
  - The scenarios fit the new scenario format directly.
  - The Symbol Lab ("prefer not to answer," nothing collected) is a new interaction type. It needs a small renderer and a test that it stores nothing.
- **SkillScore:**
  - 22 questions map to our bank format. Objectives o1–o4 have application-tier coverage for 80 and 90.
  - However, **23 option sets give the answer away by length**: the correct option is the longest or shortest. Our test refuses that, so they need rebalancing (I can propose wording; you approve).
- **Unit totals change from 7 to 8 lessons.** That affects:
  - "lesson n of 7";
  - the Unit Review text ("seven lessons");
  - Communication Essentials (every lesson badge, so one more badge required);
  - the course map count.
  
  The counts are computed. The text strings need edits.
- **Conversations:**
  - Episodes are numbered by position, and inserting one would shift Episodes 2–7. To avoid renumbering, give it its own id and label it outside the sequence (for example, "Episode 1½"), or confirm a renumber.
  - The 52 existing scripts stay byte-for-byte.
  - Jordan and Maya still wait on G8 for portraits, and the recap pilot rule applies to its closing.
- **Narration:**
  - The package lists 506 entries and 31,484 characters, including dialogue.
  - Our own inventory will count differently: speakable text, our card scripts and the SkillScore part-by-part ids.
  - I'll produce a deduplicated estimate before any authorization. No audio is to be made until then.

## 4. Pacing and calendar (from the live schedule engine; no change made)
Guided Learning estimates: Symbols 13 HS / 16 college minutes, before conversations and SkillScore.

| Class | Today | Option A: Symbols on **w01d1** (second, after Respectful) | Option B: Symbols on **w01d2** (first, before Transactional) |
| --- | --- | --- | --- |
| Fall odd, Aug 13 (Getting started: w01d1) | 7 / 9 | **20 / 25** | 7 / 9 |
| Fall odd, Aug 17 (w01d1 review + w01d2) | 9 / 11 (+ optional review) | 9 / 11 (Symbols becomes an optional review) | **22 / 27** |
| Fall even, Aug 14 (w01d1) | 7 / 9 | **20 / 25** | 7 / 9 |
| Fall even, Aug 18 (w01d1–w01d3) | 16 / 20 (+ optional review) | 16 / 20 | **29 / 36** |
| Spring, both groups, meeting 1 (w01d1–w01d3) | 23 / 29 | **36 / 45** | **36 / 45** |

**Recommendation: Option A** (a second placement on w01d1, order 2):
- It keeps "after Respectful, before Transactional" in all four calendars.
- In the fall it lands on the light Getting started class.
- It needs **no pacing change and no renumbering**, because placements attach to lesson keys and dates come from the engine.

**The cost is spring meeting 1.** It becomes four lessons (36 / 45 minutes of cards), plus a 10-minute journal, about 5 minutes of Stand & Share, the agenda and the wrap-up, in a 90-minute block. That is about 60 of 90 minutes before SkillScore and teacher activities. It is workable for high school but tight for college. Three ways to handle it, all your decision:
- (a) Accept it and treat SkillScore and the conversations as optional in that meeting.
- (b) Make the college extension card optional on that day.
- (c) Move Communication Barriers (w01d3) to spring meeting 2, which is lighter (w01d4–w01d5, 17 / 21 minutes). That is a pacing change and needs your explicit approval.

**Journal:** the package proposes swapping j01's prompt for the symbols prompt, not adding a journal. Journal numbering is unaffected. The swap is a content decision. The current j01 is about a speaker you find easy to listen to; that prompt already suits Respectful Classroom Communication.

## 5. Decisions needed before implementation
1. Placement: Option A (recommended) or B, and how to handle spring meeting 1 (a, b or c).
2. Per-lesson objectives and Check the Goal when a day hosts two lessons (the engine change in §3).
3. Episode label: an id outside the sequence (recommended) or renumber Episodes 2–7.
4. Approve the five corrections in §1, and let me rebalance the 23 SkillScore option sets for review.
5. Opening conversation: rework it around *speech* (recommended) or keep "ready."
6. Journal: keep j01 or swap its prompt.

Then, after the redesign is approved, the implementation sequence:
1. Schema mapping.
2. Artwork placement (with hashes) and the corrected SVGs.
3. The Symbol Lab renderer.
4. The bank.
5. The scenarios and Check the Goal.
6. Unit totals.
7. Tests and browser checks.
8. A deduplicated narration estimate for your authorization.
