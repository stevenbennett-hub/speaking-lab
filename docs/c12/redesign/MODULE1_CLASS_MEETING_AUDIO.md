# Class meeting 1: audio audit and recording inventory (Nov 28, 2026)

Spring class meeting 1 = w01d1–w01d3 (three lessons), journal j01, and the step descriptions. Counts are clips (one language each). "Recorded" means one of the 406 Unit 1 recordings whose revision matches the current text. Figures come from the generated inventories (`docs/learn/narration/narration-inventory.csv`, `narration-daily-inventory.csv`) and `u1-recordings.json`. Character counts are what a recording would bill (about 1 credit per character on the approved model).

**No audio was generated.** Every new recording below needs Mr. Bennett's separate authorization.

## What plays today (existing recordings, reused)
| Component | Clips | Recorded | Stale | Missing | Playback wired |
| --- | --- | --- | --- | --- | --- |
| Lesson goals: learning and language objectives (`day:wXXdY:learn/lang`) | 12 | 12 | 0 | 0 | Yes, beside each objective on the goals screen |
| Success criteria (`day:…:success`) | 6 | 6 | 0 | 0 | Yes, on the class wrap-up |
| Journal prompt, starters, Stand & Share (`journal:j01:…`) | 6 | 6 | 0 | 0 | Yes, journal and Stand & Share screens |
| Step descriptions (`stage:*:expect`) | 26 | 24 | 2 | 0 | Yes, in each screen's heading |
| Concept cards (`concept:…`) | 54 | 52 | 2 | 0 | Yes, on each card |
| Vocabulary and pronunciation (`vocab:`, `pron:`) | 52 | 52 | 0 | 0 | Yes |
| Lesson knowledge checks (`check:…`) | 12 | 12 | 0 | 0 | Yes |
| Check the Goal, w01d2 and w01d3 (`objcheck:…`) | 4 | 4 | 0 | 0 | Yes |
| "Listen to this entire step" | n/a | n/a | n/a | n/a | Yes, on every screen with 2+ playable clips |

## Stale (text changed by your direction; never played until re-recorded)
`docs/learn/narration/RERECORD.json` (tests compare it exactly):
| Clip | Why | Characters |
| --- | --- | --- |
| `concept:u1-respectful-audience:c03` EN | 002: phone-procedure sentence removed | 522 |
| `concept:u1-respectful-audience:c03` ES | 002 | 601 |
| `stage:objectives:expect` EN | 006: "There's nothing to submit during this step" | 117 |
| `stage:objectives:expect` ES | 006 | 95 |
| **Total** | 4 clips | **1,335** |

## Built, awaiting recording (no player is shown until a recording exists)
| Component | Finding | Clips (EN + ES) | Characters (approx.) | Notes |
| --- | --- | --- | --- | --- |
| Check the Goal w01d1 (`objcheck:w01d1:goal`) | 007A | 2 | 700 | Draft text first needs your review (I-71) |
| SkillScore, three meeting-1 banks (`skill:<lesson>:<q>`, `:opt-x`, `:fb-x`, `:explain`) | 004 | 660 | 42,927 | Ids, scripts and controls are wired; per-choice clips follow the shuffled order on screen; feedback controls appear only after checking. Banks are draft (G1) |
| Scenario questions (prompt, four options, feedback, explanation) | 003 | 60 | 5,391 | Draft text needs your review first (I-72); no narration ids until approved |
| Concise agenda (numbered overview) | 001 | about 6 | about 800 | The overview is new screen text; it needs an id and recordings after you approve the wording. The teacher's own agenda has no narration script today |
| Milestone messages (80 / 90 / 100) | 005 | 6 | about 700 | Optional; the panels are announced to screen readers already |
| **Total awaiting** | | **about 734** | **about 50,500** | Plus 1,335 for the four re-records |

## Rules kept
No autoplay; one player (`js/narration.js`); stale never plays; unreviewed plays only on a local copy; no answer leakage (SkillScore feedback and explanations are offered only after "Check my response"); Adam (EN) and Marto (ES) only. The 406 recordings, their history and your downloaded MP3s and review decisions are unchanged; the Windows downloader v2 still fetches all 406 (four of them will show as needing re-recording in the review page).
