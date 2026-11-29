# C10.2: narration pilot and daily-lesson audio

**Nov 25, 2026 (Claude). No narration has been recorded, and no credits have been spent on narration.** Mr. Bennett approved a pilot comparison capped at **5,000 credits** (Multilingual v2 and Flash v2.5, the 12 Speech Anxiety clips, Carolyn and Alma). The full library waits for his choice of voices and model.

## 1. Pilot status and credits

| | |
| --- | --- |
| Account (read-only check, Nov 25, 10:22 PM CT) | figures kept in the private production records |
| Credits spent on the pilot | **0** |
| Voices | Carolyn – Warm Grounded Narrator (`4rgssJ1pg3E9c0U78Iid`) and Alma – warm, trustworthy & articulated (`NGYAv6uk8AhPMVNpqTUg`). Both are available in the library; add them to the account before use. |
| Recordings | none |

**What happened.** Claude checked the account, confirmed both voices, and asked the ElevenLabs connector for free estimates. The connector priced a Flash v2.5 clip at **1 credit per character** (399 for the 399-character opening card), not the published API rate of 0.5. At that rate, the 24-clip comparison costs 5,442 credits, which is over the cap. Claude's first paid request (one Flash clip) was then refused by this session's permission controls, so nothing was generated. Claude did not try another route. An empty ElevenLabs flow, "Speaking Lab C10.2 narration pilot", holds the two estimate nodes.

**Recommended way to run it:** use the local toolkit, on Mr. Bennett's MacBook, with his key in his own terminal. The toolkit calls the API directly, where Flash is published at 0.5. It works in three steps:
1. **Probe:** record one Flash clip ("speech anxiety", 14 characters, `--scope pilot-probe`). Then read the balance in ElevenLabs and record it with `reconcile`. A drop of 7 credits confirms the 0.5 rate; a drop of 14 means 1.
2. **Pilot:** if the rate is 0.5, record the v2 pilot (2,721) and the Flash pilot (1,364): **4,085 in total**, 915 under the cap. If the rate is 1, the toolkit refuses the Flash batch until it is re-planned at rate 1. Leave out the longest pair (the opening card, 840 characters) to stay under 5,000.
3. **Listen:** run `pilot-pack` for each model, then open the private comparison page, choose the two folders, and listen and rate side by side.

The exact commands are on the comparison page and in `tools/narration/README.md`.

**Credit accounting.** The ledger records each authorization (the credits and the verified balance), each request's estimate before it is sent, and the balance readings. `generate` stops before any request that would pass the cap, and also stops when the account shows more use than the ledger estimated. Nothing is ever retried automatically.

## 2. The comparison page (private)

The page is a claude.ai artifact, "Speech Anxiety Narration Pilot", visible only to Mr. Bennett. It shows each clip's English and Spanish scripts, four players (EN/ES × v2/Flash) and five ratings from his brief:
- natural, conversational delivery;
- instructional pacing;
- pauses and emphasis;
- warm, encouraging and age-appropriate;
- clear for multilingual learners.

It also has:
- **Blind listening:** hides the model names.
- **Speed choice.**
- **Notes, a summary table and "Copy my ratings".** Ratings stay in his browser.
- **A sketch of Guided Learning for the w01d4 class,** showing where narration plays in each of the seven daily steps.
- **The credit plan and run steps.**

The audio files never leave his computer.

**Points to listen for:**
- how "Option A" / "Opción A" is read;
- the very short pronunciation clips;
- the pause after "Essential question:";
- the Spanish card says "Meta de hoy". This is the narration word list's label, while the lesson's on-screen label is "Meta de aprendizaje" and the terminology guide prefers "objetivo". This is a decision for Mr. Bennett and has not been changed.

## 3. Daily-lesson audio (built and tested; no recordings)

Narration is available on every step of Guided Learning, all through the one L4 player:

| Step | Narrated |
| --- | --- |
| Today's goals | the step description; each learning and language objective (the college objective for college); the success criteria |
| Check the goal | the question (its feedback stays text) |
| Daily journal | the prompt and the sentence starters |
| Stand & Share | the instructions |
| Today's agenda | the step description (the speech-day text on speech days) |
| Learn Today's Concept | every card, term, pronunciation and question (C10.1 inventory) |
| Reflect / exit | the exit reflection (when a day has one) and the step description |

The player's existing behavior is unchanged:
- It never autoplays, and one recording plays at a time.
- It stops when the step, route or language changes.
- The written text always stays on the page, and a missing recording never blocks Continue.
- Controls are 44-px targets, with an earbud reminder once per lesson.
- Unreviewed recordings play only on a local copy.

**Changed in C10.2:**
- **Listen sits beside what it reads.** When a class meets two planned days (for example, fall odd w01d3 + w01d4), step 1 used to show a row of unlabelled Listen buttons. Each button is now on its objective's heading, and success criteria get one button per part. Accessible names say "part 1" and "part 2". The college pathway now hears the college objective it sees; before, it heard the high-school objective.
- **Pause and replay on every control.** Short ("mini") controls now show **Replay from the start** once the item has started. Before it starts, there is still one button.
- **Step descriptions narrate what is on screen.** Review steps, revisits and short-week steps used to play the generic concept description. Stages now carry `expectKey`, and narration ids such as `stage:review:expect` and `stage:revisit-done:expect` read the same words as the screen.
- **Blanks are read as a word.** In sentence frames, "___" is read as "blank" (English) or "espacio" (Spanish), in objectives and journal starters. The Spanish word needs Mr. Bennett's review.
- **Daily inventory.** `node tests/tools/learn-validate.mjs --scripts --daily` writes `narration-daily-inventory.csv`: **810 clips (405 EN, 405 ES), 74,439 characters**. The lesson inventory is unchanged.
- **Toolkit scope.** The toolkit plans these with `--scope daily`.
- **Narration is protected from picture changes.** A test proves that adding, replacing or removing a picture, its alt text or its caption never changes a script revision. Visual packages such as C9.1 never make a recording stale.

**MacBooks:** the files are MP3 (Safari and Chrome on macOS). The browser checks ran at 1440 × 900 (MacBook Air) and at 200% zoom, in English and Spanish, light and dark.

## 4. Recommendation for the full library (after listening)

| Library | Characters | Multilingual v2 | Flash v2.5 (published 0.5) |
| --- | ---: | ---: | ---: |
| Core lessons (Units 1–6) | 329,658 | 329,658 | 165,253 |
| Daily lessons (C10.2) | 74,439 | 74,439 | 37,431 |
| Extended Learning | 44,942 | 44,942 | 22,510 |
| **All** | 449,039 | **449,039** | **225,194** |

- **If the pilot shows a clear difference in warmth, pacing or Spanish**, choose **Multilingual v2** and record over two allocations:
  - November (within the 395,000 ceiling): core Units 1–6, plus the daily items for Units 1–2.
  - After Dec 23: the rest of the daily items and Extended Learning.
- **If the two models sound comparable to you**, Flash v2.5 records everything this month for about half the credits (≈ 225,000).
- **Either way**, record in order and review each unit before the next: Unit 1 first, then the daily items for weeks 1–2, then Unit 2, and so on.
  - Spanish is recorded only after its text is reviewed (CLAUDE.md).
  - Only reviewed recordings are committed.

## 5. Tests

- **Unit:** 394 tests pass (`node --test tests/*.test.mjs`), including the new `learn-c102.test.mjs` with 5 tests and the toolkit's 22 Python tests (3 new: probe and daily scopes, reconciliation blocking, comparison pack).
- **Browser:** `tests/browser/learn_c102.py` passes 31 of 31 checks, using a generated tone served only inside the test browser.
