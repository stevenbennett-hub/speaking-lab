# Unit 1 audio: consolidated approval and production package (Nov 28, 2026)

**Purpose:** everything needed to hear Unit 1 online, with its narration, its storytelling conversations and synchronized reading, in one place. It lists exactly what Mr. Bennett approves, in order.

**Nothing in this package spends credits or publishes anything.**
- Each step marked **Approval** waits for his explicit authorization.
- Account checked Nov 28 (read-only): every cap below fits within the credits left this month. The figures are kept in the private production records, not in the repository.

## 1. The approvals, in order

| # | Approval | What it unlocks | Credits |
| --- | --- | --- | --- |
| **A1** | Review the 406 existing Unit 1 narration clips, batch by batch (§2) | Approved clips are staged into the site and play online in the preview | **0** (already recorded) |
| **A2** | Character likenesses, G8 (§3) | Portraits on the conversation cards. Until then, name badges are shown and no portrait is published | 0 |
| **A3** | Voice auditions, G9: generate the 24 audition lines (§4) | Hearing the four character voices before any conversation is recorded | ≤ **3,000** (authorized Nov 27, not yet spent) |
| **A4** | Approve the four voices after listening (§4) | Voices for the conversations | 0 |
| **A5** | **Episode 1 audio pilot:** record the opening and closing conversations in both languages, 4 tracks (§5) | The first complete online read-along experience | ≤ **5,000** |
| **A6** | Approve the pilot after the online review: listening, read-along, VoiceOver, pacing (§5.4) | Permission to plan the rest | 0 |
| **A7** | Record the remaining 24 Unit 1 tracks (Episodes 2–7, openings and closings, both languages) (§5) | All of Unit 1 with conversation audio | ≤ **20,500** |
| **A8** | Approve and publish (preview first) each set of reviewed tracks | Tracks marked reviewed; staged through the preview release process | 0 |

**Word alignment:** forced alignment of each final track costs about $0.20 per hour of audio. All 28 tracks are about 19 minutes, so under $0.10 even with retakes, run with Mr. Bennett's key on his Mac (§5.3).

**If every cap were used:** 28,500 credits. The one-take base is 17,418.

## 2. Instructional narration: 406 recordings (A1)

**What exists:**
- The full Unit 1 narration, recorded Nov 26 with the approved narrators: Adam (English) and Marto (Spanish), multilingual v2, approved settings.
- Already paid for; the accounting is reconciled and kept in the private production records.
- **All 406 match the current scripts; none is stale.**

**Not in the repository yet:** none is committed, because a recording is committed only after Mr. Bennett approves it (I-54). Until then, recordings play only on his own computer.

**Review batches, in the order a student meets them** (`tests/tools/narration-batches.mjs`):

| Batch | Clips | Contents |
| --- | --- | --- |
| w01d1 | 40 | Day objectives and checks; Respectful Classroom Communication |
| w01d2 | 60 | Day; Transactional Communication |
| w01d3 | 40 | Day; Communication Barriers |
| w01d4 | 46 | Day; Speech Anxiety |
| w01d5 | 46 | Day; Delivery Fundamentals |
| w02d1 | 48 | Day; Ethical Communication |
| w02d2 | 44 | Day; Keyword Rehearsal |
| w02d3–w02d5 | 20 | Day objectives and checks (speech days) |
| Steps | 26 | Guided Learning step descriptions, used every day |
| Journals | 36 | Unit 1 journal prompts, frames and Stand & Share |

**Start with class meeting 1 (Nov 28).** The first instructional class meeting (spring, Jan 5 or 6, 2027, by class group) teaches planned days w01d1–w01d3. Everything a student hears in it is **172 clips**: those three batches, the step descriptions and journal j01. Approving them first lets that complete lesson sequence be staged and experienced online; the other meetings follow.

**How to review** (the review kit, `README.txt`; Mac, or Windows 10/11):
1. Double-click "Open Speaking Lab.command" (Mac) or "Open Speaking Lab (Windows).cmd" (Windows). The first time, it downloads the recordings from your own ElevenLabs history: free, nothing is generated, and the key is not saved. *The Windows route is new and has not been tried on a Windows computer (none is available here); the Mac route is tested.*
2. Open `http://localhost:8768/narration-review.html`. **Start here: class meeting 1** shows that meeting's progress, opens the meeting itself in the Speaking Lab (to hear it in context) and can shorten the list to that meeting.
3. In each batch, **Play this batch in order** plays one clip after another while you read. Mark any clip **Needs a fix** with a note, then **Approve every clip in this batch not marked for a fix**.
4. Type your name and press **Export for Claude**: one `.zip` with your decisions, the fingerprint (SHA-256) of each file you heard and the approved audio. Send that one file.
5. `tests/tools/narration-stage.mjs --bundle` stages only clips that are approved, unchanged, current and recorded with the approved narrators, all or nothing. They are then marked reviewed and play online in the next release candidate.

**Fixing a clip:** a clip marked for a fix gets a proposed fix (script wording or pronunciation) for approval. Re-recording it is a separate, small paid request.

**Size:** about 70 MB of MP3 for all 406. This is an estimate from the 66,212 script characters, because the files aren't on this machine.

## 3. Character likenesses, G8 (A2)

**The four characters** (`docs/c12/characters/v0.3/character-registry.json`; identities unchanged since Nov 27):

| Character | Role | Portrait reference |
| --- | --- | --- |
| Jordan, 17, junior | Primary host | Short coiled twists, navy hoodie, relaxed expression |
| Maya, 17, junior | Primary host | Long dark wavy hair, burgundy sweater, small hoop earrings |
| Imani, 18, senior | Recurring guest (not in the Unit 1 conversations) | Long box braids, forest-green sweater, small gold jewelry |
| Mateo, 16, sophomore | Recurring guest (not in the Unit 1 conversations) | Curly dark hair, gray hoodie, open smile |

Unit 1 uses only Jordan and Maya, so the Unit 1 pilot needs G8 and G9 for those two. Imani and Mateo can be approved later, before Unit 2.

**Where the portraits are (D2, Nov 28):**
- The portraits, casting references and ChatGPT's galleries that embed them are **not in the public repository**. They're in the private likeness folder, listed by hash in `docs/c12/characters/PRIVATE_LIKENESS_ASSETS.sha256`.
- The online preview shows a **name badge** (the initial and the name) in place of each portrait. The badge is still marked while that character speaks.
- **To review:** the Mac review kit and the single-file preview show the portraits, privately, on the conversation cards.

**Checklist for each portrait:**
- fictional: it doesn't resemble a real student or a known person;
- matches the registry description;
- age-appropriate;
- represents Wyandotte High School with strong African American and Hispanic/Latino representation;
- no text, logos or phones;
- clear at 56 px in a circle;
- the alt text in both languages is accurate.

**Decision per character:** approve, or ask ChatGPT for a revision. A new image would be new artwork, so it isn't generated here.

**Formal approval form (Nov 28, private):** `G8-Likeness-Approval-Jordan-Maya.html`, delivered privately (never in the repository; built by `tests/tools/g8-form.mjs`, which refuses to write inside it). It shows each portrait at full size and as the 56 px card circle, the registry description and both alt texts, the seven checks above, and Approve or Request a revision with a note. The export records each portrait's SHA-256, so an approval applies to exactly the image reviewed.

**After approval:** the registry status becomes "approved …", the build adds the portrait path, and `conversation-portraits.py` places the 112 px copy in `site/`. The pre-publication check then allows that portrait, and only that one.

## 4. Voices, G9 (A3, A4)

| Character | Voice (ElevenLabs library) | Voice id |
| --- | --- | --- |
| Jordan | Marcos | `MjDkeH2x9hCiWKXZtUPc` |
| Maya | Veronica | `86U1Fs5aPKKkDKi9PRxz` |
| Imani | River | `wkqe33083YLBV35we7yB` |
| Mateo | Carlos | `AsHHje51j2aYdrvLDHfG` |

**Auditions (A3):**
- 24 lines: four characters × three lines × two languages. That's 1,499 characters on Eleven v4, one take, prepared in `docs/c12/voice/auditions.json`.
- **Smaller option for Unit 1:** Jordan's and Maya's 12 lines only, 688 characters. Imani and Mateo can be auditioned before Unit 2.
- A 3,000-credit cap was authorized Nov 27 but nothing has been spent. This session's safety check refused a paid generation request on Nov 27, and it was not retried.
- **Recommended route:** Mr. Bennett records the lines himself in the ElevenLabs website with the kit's `Voice-Audition-Worksheet.html`, which has the exact lines, voices, model and filenames, with a running credit total. He then listens in `Voice-Auditions.html`.
- **Within the cap either way:** all four characters (1,499) or Jordan and Maya first (688), both under the 3,000 authorized.

**Approval (A4):** for each voice, check:
- natural in both languages, which needs a **fluent Spanish reviewer** for Spanish;
- clear at 1× and 1.25×;
- suited to a 17-year-old student character;
- distinct from the other voices and from the narrators;
- the voice's **library terms allow use in an educational product** (to verify on each voice's page; it is "pending" in the registry).

## 5. Conversations: 28 complete tracks with word-level alignment (A5–A8)

**Scope:** 7 openings plus 7 Beyond the Lesson closings, in English and Spanish, give **28 tracks**: 15,919 characters, about 19 minutes of audio.

**Inputs:** generated from the site's episode files, word for word, in `docs/c12/voice/u1-dialogue-inputs.json` and the readable `docs/c12/voice/U1_RECORDING_INPUTS.md`. A test keeps them in sync with the scripts.

### 5.1 Method

- **Recording:** ElevenLabs **Text to Dialogue, Eleven v4**, one request per track, with the approved character voices.
- **Constraints:** no music, no spoken speaker labels, exact turn order, and the files named as listed.
- **Who records:** this session's tools can't run Text to Dialogue (and paid requests from here were refused), so Mr. Bennett records each authorized stage in the ElevenLabs website. The kit can carry a recording worksheet, like the auditions one.
- **Mastering** by `tests/tools/conversation-assemble.py`: one final track per language, about −16 LUFS integrated, true peak at or below −1 dBTP (measured), with line cues.

### 5.2 Episode 1 pilot first (A5)

| Track | Characters |
| --- | --- |
| `u1-conversation-01.en`, "Is Anybody Actually Listening?" | 664 |
| `u1-conversation-01.es` | 747 |
| `u1-recap-01.en`, "I Waited This Time" | 420 |
| `u1-recap-01.es` | 449 |
| **Pilot total (one take)** | **2,280** |

**Proposed cap: 5,000 credits** (separate authorization). That covers two full takes of all four tracks, plus a few line retakes. The website's free regenerations for identical text may reduce this.

**Prepared for after the voice approval (A4):** the kit's `Episode1-Recording-Worksheet.html` lists the four tracks turn by turn, word for word from the site's episode files, with each turn's voice, the filenames, copy buttons and a running credit total against the 5,000 cap. It opens with "Not authorized yet" until A4 and A5.

### 5.3 Word-level alignment for every final track

1. Run `python3 tests/tools/conversation-align.py <episode file> --lang en --text` to get the exact spoken transcript, without names or tags.
2. Run ElevenLabs **Forced Alignment** on the final mastered track with that transcript, on Mr. Bennett's Mac. The key is typed at the prompt and never saved; the commands are in `docs/c12/READALONG_LITERACY_PLAN.md` §3.
3. Run `conversation-align.py --forced` to validate the result: at least 98% word coverage, times never going backwards and within each line. It writes the timings into the track record.
4. Run `conversations-build.mjs` to copy them into the episode.

Never duration ÷ words, never interpolated; each language is aligned separately. If an alignment fails validation, that track falls back to speaker highlighting (no word timing) until it is fixed.

### 5.4 Pilot review in the online preview (A6)

**What we look for:**
- audio quality in both languages: names, pacing, emotion and chemistry between the characters;
- read-along accuracy: Follow each word, Follow each speaker, Just listen, at 0.75×, 1× and 1.25×, and while pausing and scrubbing;
- auto-scroll;
- the opening on card 1 and the closing after the last card, with Take It With You;
- pacing within a real class meeting;
- VoiceOver on a district MacBook;
- the four language-support levels;
- classroom use without earbuds unless permitted.

**Approval:** each track marked reviewed. The pilot's lessons on this are recorded before A7.

### 5.5 The remaining 24 tracks (A7)

**Base:** 13,639 characters. **Proposed cap: 20,500 credits** (separate authorization, after A6), about 50% for retakes. Recorded in batches: three episodes, then three more.

**For each batch:** assembly, alignment, a listen-through, a private ledger record (authorization, estimate, credits, generation ids, balance before and after) and the online review.

**Enabling closings:** the other six closings are shown to students only when Mr. Bennett enables them after the pilot (`RECAP_PILOT`).

## 6. Credits summary

| Stage | One take | Proposed cap | Status |
| --- | --- | --- | --- |
| Narration review and staging (A1) | 0 | 0 | Ready (kit) |
| Auditions (A3) | 1,499 | 3,000 | Authorized Nov 27; nothing spent |
| Episode 1 pilot, 4 tracks (A5) | 2,280 | 5,000 | **Needs approval** |
| Remaining 24 tracks (A7) | 13,639 | 20,500 | Needs approval after A6 |
| Forced alignment, 28 tracks | about $0.06 | under $0.20 | With each stage |
| **Total** | **17,418** | **28,500** | Within this month's credits |

## 7. What happens without these approvals

**Before audio approvals:** the online preview of Unit 1 is complete in text:
- conversations as transcripts, with name badges;
- narration controls absent wherever a clip hasn't been approved.

**As approvals arrive:**
- After A1, narration plays.
- After A2, portraits appear.
- After A5 and A6, Episode 1 plays with synchronized reading.
