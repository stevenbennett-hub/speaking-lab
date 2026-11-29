# C10.4: Unit 1 calibration (12 clips), recorded; waiting for listening approval

**Nov 26, 2026 (Claude).**
- **Authorization:** Mr. Bennett authorized up to **72,500 credits** for Unit 1 narration, with these gates:
  1. Spanish script review first.
  2. The 12-clip calibration first.
  3. **Stop** for his listening approval.
  4. No automatic continuation.
- **Status:** gates 1 and 2 are done. **The remaining Unit 1 batch has not been started.**

## Spanish script review (gate 1)

The six Spanish calibration scripts were checked against the screen text:
- intro card c01;
- strategies c04;
- preparation c05;
- vocabulary;
- pronunciation;
- the w01d4 goal check.

**All six match the screen text.** C10.4 terminology was applied before recording:

| Term | Before | Now |
| --- | --- | --- |
| Intro card label | "Meta de aprendizaje" | **"Meta de hoy"**, as the narration reads it |
| Today's objectives heading | | **"Objetivos de aprendizaje"** |
| Sentence-frame blanks | | read as **"espacio en blanco"** |
| "Speaking Lab" | | stays the platform's proper name |

This raised Unit 1 to **66,212 characters** (EN 31,211, ES 35,001).

## What was recorded (gate 2)

| | |
| --- | --- |
| Flow | an ElevenLabs flow, one node per clip, labelled with its narration id and language (ids in the private production records) |
| Model | `eleven_multilingual_v2`, mp3 44.1 kHz 128 kbps |
| Takes | one per clip, no retries |
| English voice | Adam `s3TPKV1kjDlVtZbl4Ksh`, settings `en-2026-11-26` (stability 0.55, similarity 0.78, style 0, speaker boost, speed 0.95) |
| Spanish voice | Marto `ojGau167OE7nUATM1xDa`, settings `es-2026-11-26` (the same, speed 0.93) |
| Credits | charged exactly the estimate; reconciled with the account (figures in the private production records) |

**Clips (seconds, English / Spanish):**

| Clip | Duration |
| --- | --- |
| c01, Nerves are normal | 22.8 / 31.2 |
| c04, two strategies | 14.9 / 20.3 |
| c05, preparation, not perfection | 16.8 / 21.8 |
| vocabulary "speech anxiety" | 4.0 / 5.8 |
| pronunciation | 1.3 / 1.5 |
| w01d4 goal check | 17.7 / 23.6 |

Node and generation ids are recorded in the private production records.

## Listening checklist for Mr. Bennett

Listen on the ElevenLabs flow canvas; each node plays its clip. Or listen in the local review kit once the MP3s are added: the Speech Anxiety lesson and the w01d4 goal check, with "Listen to this entire step".

- **Pace:** is 0.95 (Adam) and 0.93 (Marto) right for multilingual learners? Too slow or too fast?
- **Tone:** friendly and clear without sounding like an ad; calm rather than "bright"?
- **Spanish:** is Marto's Mexican Spanish natural for Wyandotte's Spanish-speaking students? Check accents and "ansiedad al hablar".
- **Short clips:** does the pronunciation clip start cleanly, with nothing clipped?
- **Goal check:** "Opción A / B / C" read neutrally, without hinting at the answer?
- **Consistency:** do the clips sound like one narrator across cards?

**Possible answers:**
- Approve the settings as they are. Claude then records the rest of Unit 1: 394 clips, **63,491 credits**, within the 72,500 authorization.
- Adjust a setting. This creates a new settings id. The calibration clips would be re-recorded with it (about 2,721 more), still within the authorization.

## Getting the audio into the site

This session's workspace has no network access, so Claude cannot download the MP3s. Download the 12 clips from the flow and attach them. Claude then:
1. matches each file to its node, by name or by duration (table above);
2. names it by narration id (`media/narration/concept/u1-speech-anxiety/c01.en.mp3`, …);
3. adds its manifest entry (voice, model, settings, rev, chars, credits, date), marked `reviewed: false` until approved;
4. builds the review kit with `--audio`.

Unreviewed recordings play only on the local copy, never on a published site.
