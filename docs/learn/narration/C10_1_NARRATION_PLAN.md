# C10.1 narration production plan (for Mr. Bennett's authorization)

**Nov 25, 2026. Nothing has been generated and no credits have been spent.** The toolkit (`tools/narration/`, ChatGPT's C10.1 package adapted by Claude) is tested offline with mocked provider calls. The only live ElevenLabs calls were two read-only lookups: the account's usage and the public voice library (neither costs credits).

## 1. Account (verified from the ElevenLabs account, read-only)
| | |
| --- | --- |
| Account | Plan, allowance, usage, balance and reset date: kept in the private production records (Nov 28) |
| Overage | $0 |

## 2. Inventory (regenerated from the C9 build, `docs/learn/narration/narration-inventory.csv`)
| Scope | Clips | Characters |
| --- | ---: | ---: |
| **Core (Units 1–6)** | 1,748 (874 EN + 874 ES) | 329,658 |
| Extended Learning (C8) | 172 (86 + 86) | 44,942 |
| All | 1,920 | 374,600 |

By unit (core, both languages): Unit 1 278 clips / 50,532 characters · Unit 2 436 / 82,290 · Unit 3 256 / 45,725 · Unit 4 222 / 40,193 · Unit 5 172 / 30,801 · Unit 6 384 / 80,117.

Compared with ChatGPT's C6/C7 planning snapshot: the same 1,748 core ids and paths; **12 script revisions changed** (the authorized Spanish terms in Units 1, 2, 3 and 4 lessons and checks, and the college narrative time in Unit 5), net −25 characters. C9 changed no script (alt text and captions are not narrated). Every path is `site/media/narration/<id with / for :>.<lang>.mp3`, which is what the site's player (`narrationPath`) and the manifest (`data/narration.json`: `{ present, reviewed, rev }` per language) expect; a mocked export merged into a copy of the site passes the site's own narration validator and plays as "ok", and the production filter still leaves out recordings of draft lessons (tested).

## 3. The 12-clip pilot (Speech Anxiety and Confidence)
Unchanged since C6/C7 (all six revisions match), 2,721 characters:

| Id | EN chars | ES chars |
| --- | ---: | ---: |
| `concept:u1-speech-anxiety:c01` (opening, essential question, goal) | 399 | 441 |
| `concept:u1-speech-anxiety:c04` (two strategies; private support) | 261 | 274 |
| `concept:u1-speech-anxiety:c05` (preparation, not perfection) | 253 | 258 |
| `vocab:u1-speech-anxiety:speech-anxiety` | 75 | 83 |
| `pron:u1-speech-anxiety:speech-anxiety` | 14 | 18 |
| `objcheck:w01d4:goal` (three options) | 323 | 322 |

The exact scripts are in `pilot-script-review.csv` (delivered with this plan). Points to listen for: "Option A / Opción A" reading; the short pronunciation clips (14 and 18 characters); the Spanish card says "Meta de hoy" (the narration word list's label, matching the lesson's on-screen "Meta de aprendizaje"; the terminology guide prefers "objetivo" for objectives: a decision for you, not changed).

## 4. Voices (proposed for your listening; previews are free)
Matched pair recommended (same warmth and pace in both languages):

| | Proposed | Why | Alternates |
| --- | --- | --- | --- |
| **English** | **Carolyn – Warm Grounded Narrator** (`4rgssJ1pg3E9c0U78Iid`), American, female, calm | Built for e-learning and instructional narration; reassuring without being breathy or theatrical (fits Speech Anxiety) | Justin Time – Warm eLearning Explainer (`uFIXVu9mmnDZ7dTKCBTX`, male); Steven – Warm Explainer (`8Ilp640GtgxrL0NkxiUv`, male) |
| **Spanish** | **Alma – warm, trustworthy & articulated** (`NGYAv6uk8AhPMVNpqTUg`), neutral Latin American, female | Neutral Latin American accent, unhurried and clear: easy for multilingual learners | Arturo Tutorías (`jUzQhbFtXaz1IwDyMfJr`, male, neutral Latin American "patient teacher"); Jimena (`e2O1QWPjCgelcidmwXnM`, Mexican, female) |

These are ElevenLabs library voices: each must be added to the account before API use (1 of 160 voice slots is used). Listen to the previews in the ElevenLabs Voice Library before choosing; a voice choice is yours.

## 5. Models (published rates, checked Nov 25, 2026)
| Model | Credits per character | Core library | Notes |
| --- | ---: | ---: | --- |
| **Multilingual v2** (`eleven_multilingual_v2`) | 1 | 329,658 | The provider's most stable long-form model; 29 languages; recommended for audiobook-style narration. `language_code` is not supported (the toolkit no longer sends it). |
| Eleven v4 (`eleven_v4`) | 1 | 329,658 | Newest; the provider recommends it for long-form narration with emotional delivery. New: verify settings and Spanish quality in the pilot. |
| Eleven v3 (`eleven_v3`) | 1 | 329,658 | Expressive; 5,000-character limit per request (all scripts fit). |
| **Flash v2.5** (`eleven_flash_v2_5`) | 0.5 | 165,253 | Half the cost, low latency; quality to be judged by ear. |
| Turbo v2.5 | — | — | Deprecated by the provider; the toolkit refuses it. |

## 6. Credit estimate and recommendation
| Step | Credits (estimated) |
| --- | ---: |
| **Pilot comparison**: the 12 clips in Multilingual v2 **and** Flash v2.5 (same voices) | **4,085** (2,721 + 1,364) |
| Optional: the same 12 clips in Eleven v4 | + 2,721 |
| Core library in Multilingual v2 (or v4) after the pilot | 329,658 (the pilot's v2 clips are reused: same fingerprint, not paid twice) |
| Core library in Flash v2.5 instead | 165,253 |
| Extended Learning (December allocation) | 44,942 (v2) or 22,510 (Flash) |

**Recommended authorization now:** the pilot comparison, **cap 7,000 credits** (v2 + Flash + optional v4, with room for one re-record). After you listen and choose:
- **Quality-first (Multilingual v2 or v4):** core library 329,658 this month, inside your proposed **395,000** ceiling with a **≈ 61,000** reserve for re-records (395,000 − 329,658 core − ≈ 4,300 of pilot clips not reused), leaving 20,870 of the current balance outside the cap. Extended Learning in the December allocation (after Dec 23).
- **Cost-first (Flash v2.5):** core 165,253 and Extended Learning 22,510 both this month (≈ 192,000 with the pilot comparison), leaving ≈ 224,000 of this month's credits unused (they do not roll over), or available for a film pilot.
These are estimates at the published rates; the toolkit reserves them conservatively and stops at the authorized cap, but it can't read the provider's actual charge. Reconcile the account's usage after the pilot and after each batch.

## 7. What changed in the toolkit (Claude)
- **Models and rates:** added `eleven_v3` and `eleven_v4`; refuses deprecated `eleven_turbo_v2_5`; a profile can't estimate below the published rate.
- **`language_code`** is sent only to Flash v2.5, v3 and v4 (the API says it is not supported for Multilingual v2; before, every v2 request carried it).
- **Allocations ledger:** `authorize-allocation` records each authorization (credits, the verified provider balance, period, who authorized); `generate` refuses a cap above the recorded total. One workspace carries reservations across months.
- **HTTP errors** record the status code (never the response body); still "uncertain", never retried automatically.
- **Relative `--repo`** paths now work (they used to fail the inventory regeneration).
- The C6/C7 snapshot is removed: plans always regenerate from the repository. Proposed profiles (`profiles/`) are labeled proposals.
- **Tests:** 19 pass (ChatGPT's 12, adapted to the current inventory, plus 7 integration tests: current inventory and paths; pilot ids; rates and deprecations; `language_code`; HTTP error notes; allocations across months; mocked export merged into a site copy, validated by the site and filtered by production). `tests/narration-toolkit.test.mjs` runs them in the repository suite.

## 8. To run the pilot (after your approval only)
1. Add the chosen voices to the account; copy `tools/narration/profiles/proposed-a-multilingual-v2.json` (and the Flash one) to a private folder as `profile.local.json` with the voices you chose.
2. `python3 narrate.py plan --repo /path/to/speaking-lab --profile profile.local.json --scope pilot --out ~/narration/pilot-v2` (prints the digest).
3. `python3 narrate.py authorize-allocation --work ~/narration/work --credits 7000 --verified-balance <balance> --period 2026-11 --authorized-by "Mr. Bennett" --confirm-instructor-authorization`
4. Set `ELEVENLABS_API_KEY` in your own terminal (never in chat or a file in the repository), then `generate … --authorize-plan <digest> --max-estimated-credits 7000 --confirm-reviewed-scripts-and-billing`.
5. `review`, listen to every clip, mark approved clips, then `export` and send the overlay to Claude to merge and test.
