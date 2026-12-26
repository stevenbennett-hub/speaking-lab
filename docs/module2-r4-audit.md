# Module 2 • R4 audit and repair register

**Hold all 11 lessons for verification.** Preview banner and source branch agree on f97ea7f. This is a triage audit against Speaking-Lab-Instructional-Gold-Standard.md version 10. No Duet score or approval is implied. The branch contains partial repairs, separate from the reviewed preview.

## What students encounter

|Lesson|Evidence on R4 and decision|Work on this branch or assigned|
|---|---|---|
|2.1 Audience|The two invitations, independent option, follow-up and three responses are useful. “I know what I’ll try today” is a self-report that sets goal=true.|Scout replaced it with a choice and corrective feedback. Retest keyboard focus, saved goal and prior codes.|
|2.2 Feedback|Preview resumed at Step 8. Shared overview drops the question present in lesson data. The final reflection validator accepts a single letter. Check the listening lab and its return path.|Scout restored the question, added a goal check and replaced the shared journal. Test feedback against a new speaker sample and switch roles.|
|2.3 Narrow your topic|R4 shows Mateo and Maya at a baseball exhibit. Dialogue goes straight to objectives and a readiness list. Avoid confusing the earlier Heritage project code with the deployed lesson.|Claude to restore the question and interactive goal check. Students should narrow a fresh broad topic and explain why the narrower version works.|
|2.4 Can I say that?|The late-bus example correctly distinguishes sign-ups from riders. The essential question appears on Step 2. The “Speech plan” label can mislead.|Claude to align the opening and preserve the evidence distinction. Verify practice before a new claim check.|
|2.5 Source trust|Live eight-step baseball opening goes from dialogue to objectives. Claude’s different draft has a question and a goal check. The draft is not the deployed build.|Claude to reconcile versions. Require a reason to keep, investigate or replace a source for a specific fact. Retest timing.|
|2.6 Find it, cite it, say it|The eight-step search and oral citation sequence moves across garden, baseball and library examples. A publisher and link do not show that the student read the supporting evidence. The final step uses a single reflection.|Claude to teach Search → Open → Verify → Record. Simulate an AI Overview with a checkable error. Distinguish Google, a results link, a long working direct link and the underlying publication. Have another reader retrieve the evidence. Reserve APA for 2.7 and oral citation technique for 2.8.|
|2.7 APA references|“Learn” and “Speak” differ from standard labels. One final response. The Canvas shortcut omits evidence available in the download.|Scout aligned labels, added three validated responses and reused the full export for Canvas. Check a saved prior version and a changed date.|
|2.8 Oral citations|The four clues and solo path are present. Same label, journal and Canvas shortcut issues as 2.7.|Scout made equivalent changes. Verify follow-up evidence and the speech score when rehearsing.|
|2.9 Thesis|Live opening shows dialogue, objectives and a list without the essential question. Nine minutes shown. Spanish dark theme retained Step 1 and both objective labels.|Scout repaired the shared cover and journal. Check whether listeners can recover the intended order from a new thesis.|
|2.10 Outlines|Ten minutes shown. Same shared cover and one-letter completion fault. Outline lab needs a round trip test.|Scout repaired the shared cover and journal. Verify students can speak from cues and preserve rehearsal marks.|
|2.11 Evidence|Eight minutes shown. Shared cover and reflection fault. Distinguish one person’s experience from a claim about a whole group.|Scout repaired the shared cover and journal. Verify a new application with corrective feedback and a listener explanation.|

## Release evidence by category

Each row below applies individually to 2.1 through 2.11. Unverified items remain open for every lesson. No points awarded or deducted on unobserved behavior. Require 90/100 and no blockers in the independently reviewed build.

|Category and weight|Evidence collected|Outstanding verification|
|---|---|---|
|Content and essential question · 20|Opening and source comparisons above. Four questions existed in data but the cover omitted them.|Verify the assigned Lumen chapter, URL, terminology, model answer, standards, two objectives and goal check. Map every assessed skill to explicit instruction and ungraded practice with feedback.|
|Multilingual access · 15|Bilingual strings inspected. 2.9 language and theme round trip. Listen controls observed on standalone routes.|Compare English and Spanish directions, feedback, starters and every control. Hear read-aloud on each step. Accept original writing in any language and equivalent accommodations.|
|Story, art and pacing · 10|Observed inconsistent layouts and short estimates. 2.3 and 2.4 have distinct current stories.|Compare with approved 1.1. Verify scenes, character continuity, licensed art, contextual flip images, credits, crops and transitions. Time speaking and writing for 20–25 minutes, maximum ten cards. Keep Heritage project tasks separate.|
|Quick Check · 15|Shared handler preserves an existing choice. An old check in lesson JSON is filtered out in the active shared flow.|Verify fresh situations, credible distractors, neutral hints, corrective explanations, no success symbol for errors and first score after retry, reload and language change.|
|Partner share · 15|2.1 includes a recorded follow-up. 2.7 and 2.8 offer solo practice. Shared repair adds role switching and solo prompts.|Test both paths, role modeling, essential question, example, relevant follow-up, both requests where applicable, no invented partner or identifying details.|
|Reflection and Canvas · 15|Confirmed weak shared validator and abbreviated shortcuts. Targeted branch checks passed.|Check three original responses, rejected prompts/models, short multilingual answers, manual submission, earned code, full copy and download, revised work and prior credit.|
|Mobile, saving and completion · 10|2.9 retained its opening through theme changes. Branch tests are isolated checks.|Run phone, tablet and desktop in both languages and themes. One theme switch, keyboard, 4.5:1 contrast on both card faces, zoom, Back, resume, blocked saving on entry and midway, draft rescue, timers, progress and next route.|

For every rehearsal check a single delivery change, PVLEGS demonstration, precise cues, two performances and saved markings. For every media item verify rights, bilingual access, captions or equivalent, controls, fallback and playback after deployment. Mark inapplicable criteria only after inspecting the lesson.

## Reproduction

Run `node tests/module2-repair.mjs` at the repository root. The test body ran against files retrieved from the repair branch. It checks syntax, bilingual goal choices, writing examples, shared validator loading and selected export and journal wiring. It does not run a browser. Inspect the final routed page after redirects and iframe loading. Do not score a transient screen, a source string or a private prototype as live behavior.
