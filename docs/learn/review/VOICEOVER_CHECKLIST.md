# Manual VoiceOver checklist (district MacBook)

**Who:** Mr. Bennett (or a colleague), on an actual district MacBook, in the browser students use.
**When:** before any classroom release of Guided Learning or concept lessons. **This manual test is a release requirement.** Automated tests cannot replace it.
**Time:** about 45 minutes.

## What has been tested automatically, and what hasn't

| Tested automatically (Playwright, Chromium, every package) | Only a person with VoiceOver can confirm |
| --- | --- |
| Every button and link has an accessible name; pressed and current states are set (`aria-pressed`, `aria-current`) | That VoiceOver actually reads those names and states, in a sensible order |
| Focus moves to the new step or card heading; the live regions receive text | That the announcements are spoken, once, at the right moment, and aren't cut off |
| Keyboard-only navigation works (Tab, Enter, Space, arrow keys on cards) | That the VoiceOver keys (VO = Control + Option) and the rotor reach everything |
| Controls are at least 44 px; no horizontal scroll at 200% zoom (640 CSS px) | That 200% zoom on the real MacBook screen is usable |
| Images have alt text in both languages | That alt text and Spanish pronunciation sound right |
| Dark and light themes render | Contrast and focus visibility on the real display |

Record each result as **Pass**, **Fail** (write what you heard) or **N/A**.

## Before you start
1. Use the district MacBook, Safari or Chrome (whichever students use), with the screen at its normal resolution.
2. Open the development preview (drafts are visible there) or a local copy. Choose the high school pathway and your class periods.
3. Turn on VoiceOver: **Command + F5** (or hold Command and press Touch ID three times). Set the speaking rate you'd expect a student to use.
4. Useful keys: **VO** = Control + Option. VO + → / ← reads the next / previous item. VO + Space activates. **VO + U** opens the rotor (headings, links, form controls). Tab / Shift + Tab move between controls.
5. Have earbuds ready (classroom policy: earbuds only with permission for an instructional activity).

## A. Today's Lesson: Guided Learning (use a day with concepts, such as the w13d1 class or the first-week class)
| # | Do this | You should hear | Result |
| --- | --- | --- | --- |
| A1 | Open Today's Lesson. Use the rotor (VO + U) → Headings | "Today's Lesson", "Today's goals" (step heading), and a short list of headings, not dozens | |
| A2 | Find the view switch | "Guided Learning, toggle button, selected" (or "pressed") and "Full Lesson view, toggle button" | |
| A3 | Move to the step list | "Today's steps, navigation", "Step 1 of N", each step as a button; the current one "current step" | |
| A4 | Read the first step | The step type and estimate ("Individual learning"), the heading "Today's goals", "What to expect: …", the learning and language objectives, the success criteria | |
| A5 | After the objectives, find "Today has N steps…" and the folded "See today's full agenda" | Read as a collapsed disclosure; VO + Space expands it; every step with its activity type, "About N min (estimate)" and what to expect | |
| A6 | Expand "Today's tasks" (collapsed) | The task count ("0 of 2 required done"), each task with "I did this, checkbox" or "Automatic" | |
| A7 | Check one "I did this" box | "Checked. Saved in this browser." Focus stays on the same checkbox; the summary stays open | |
| A8 | Activate "Next step (Check the goal)" | The new heading is read with "Step 2 of N: Check the goal"; focus is on the heading | |
| A9 | Objective check: choose an answer, then "Check my answer" | The fieldset question, each option with its letter, then "Correct." or "Not yet." with feedback | |
| A10 | Activate Next without answering | It moves on: nothing blocks Continue | |
| A11 | Journal step | The journal prompt, vocabulary and starters; "Journals are written by hand. Nothing you write is collected here." | |
| A12 | Stand & Share step | "Partner discussion" and the instructions | |
| A13 | Agenda step | The numbered agenda; any activity type set by Mr. Bennett and its description | |
| A14 | Jump to a later step from the step list | That step's heading is read; the step count updates | |
| A15 | Last step | "Return to the beginning" instead of Next; activating it returns to step 1 | |
| A16 | Reload the page | "Welcome back: you're on step N" and "Start from the first step" | |

## B. A concept step (note cards)
| # | Do this | You should hear | Result |
| --- | --- | --- | --- |
| B1 | Open a concept step (for example Transactional Communication) | The lesson title, the draft label (preview only), the assigned reading, "Card 1 of N" | |
| B2 | Card dots ("Cards in this lesson") | Each as "Go to card N: heading", the current one marked as the current step | |
| B3 | Continue through cards | Each new card heading is read; focus moves to it; ← and → also change cards when the card has focus | |
| B4 | Vocabulary card | Term, "Say it: …" respelling, definition, example; "Cognate" where marked | |
| B5 | Diagram card (c04, Transactional Communication) | The alt text in English; then switch to Spanish and hear the Spanish alt text | |
| B5a | On a Unit 2 diagram (for example Audience Analysis, card 3), press "Enlarge diagram" (VO + Space) | "Enlarge diagram, button" (Spanish: "Ampliar diagrama"); then a dialog named by the diagram's alt text with focus on "Close". VO + → reads the picture's alt text. Esc (or Close) returns to the same "Enlarge diagram" button on the same card | |
| B6 | Example card | "Example" / "Not an example" (or the label, such as "Precise direction") as words, not only icons, then "Why?" | |
| B7 | Knowledge check | As A9; a multiple-answer check reads "checkbox" for each option and "You chose N of the M correct answers" | |
| B8 | Practice card | "Speaking practice · With a partner · About 2 min", the prompt, "Skip for now" | |
| B9 | Optional reading ("Explore the Textbook") | A collapsed disclosure; the link says it opens in a new tab | |
| B10 | Last card, end panel | "Your practice record" in plain words; never "graded", "mastered" or "submitted" | |
| B11 | "Next step" below the card | Leaves the concept and reads the next step's heading | |

## C. Narration controls (only where a recording exists; none are published yet)
Skip this section until reviewed recordings exist on a local copy. Then:

| # | Do this | You should hear | Result |
| --- | --- | --- | --- |
| C1 | Find "Listen (this card)" | Button name starts with the visible word; the earbud reminder "Use earbuds with teacher permission." once per lesson | |
| C2 | Activate it | "Playing."; the button becomes "Pause (this card)" | |
| C3 | Pause, Replay, Speed | "Paused."; Replay restarts; Speed is a labelled pop-up with 0.75× to 2× | |
| C4 | Change card or step while playing | Playback stops; no overlapping audio | |
| C5 | A missing recording | "Audio coming soon. Read the card." (text, not an error) | |

## D. Language switching
| # | Do this | You should hear | Result |
| --- | --- | --- | --- |
| D1 | Switch to Español in the header | The page re-reads in Spanish: "Aprendizaje guiado", "Paso 1 de N", "Metas de hoy" | |
| D2 | Read a Spanish card | VoiceOver switches to a Spanish voice (the page marks the language); pronunciation is acceptable | |
| D3 | Any English left on a Spanish page (such as reading titles in English) | It is marked as English and read with an English voice | |
| D4 | Switch back to English | Focus is not lost; the current step is kept | |

## E. Full Lesson view
| # | Do this | You should hear | Result |
| --- | --- | --- | --- |
| E1 | Activate "Full Lesson view" | "Full Lesson view, selected"; the whole lesson on one page | |
| E2 | Rotor → Headings | The page's sections (goals, journal, agenda, practice), in order | |
| E3 | The checklist panel (Today) | "My Learning Checklist" with Today and This Week buttons; checking a task is announced | |
| E4 | Switch back to Guided Learning | Returns to the same step | |

## F. Keyboard focus and zoom
| # | Do this | Expect | Result |
| --- | --- | --- | --- |
| F1 | Tab through a whole step with VoiceOver off | A visible focus ring on every control, in the order you see them | |
| F2 | Same in dark mode (Preferences) | Focus ring still clearly visible | |
| F3 | Zoom to 200% (Command + +) | No sideways scrolling; buttons still large; text not cut off | |
| F4 | Print from Guided Learning (Command + P) | The print preview shows the full lesson, not the step controls | |

## Record
- Date, MacBook model, macOS version, browser and version, VoiceOver voice and rate:
- Failures (number, what you heard, what you expected):
- Overall: ☐ Pass, ready for classroom release of the tested features ☐ Fail, needs fixes

Send failures to Claude with the step number; they will be fixed and this checklist repeated for the affected rows.
