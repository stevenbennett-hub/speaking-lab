# Read-along podcasts and literacy in Speaking Lab (draft, Nov 28, 2026)

**Direction (Mr. Bennett, Nov 28):**
- Literacy development becomes an intentional part of Speaking Lab, not a separate intervention.
- Many Wyandotte students are multilingual learners, and many read below grade level.
- **All 52 Speaking Lab Conversations become interactive bilingual read-along podcasts**, not films.
- Every support is available to every student, with **no reading-ability labels** and **no reduced academic expectations**.
- Supports appear progressively, when needed, with no extra required steps.
- The pilot is **Unit 1, Episode 1** ("Is Anybody Actually Listening?"), before any expansion.

## 1. Two distinct experiences

| | **Speaking Lab Conversations** (read-along podcasts) | **Beyond the Podium** (cinematic films) |
| --- | --- | --- |
| Purpose | Reading comprehension, language acquisition, academic understanding | Emotional engagement, character development, real-world application |
| Form | One complete audio track per language, with a synchronized transcript | Short films inside interactive learning labs |
| Scope | All 52 concept lessons | Only where **seeing** the performance teaches: nonverbal communication, audience behavior, interpersonal misunderstandings, emotional reactions, persuasive techniques, ethical dilemmas, real-world communication decisions |
| Status | Episode 1 pilot built (transcript first; read-along ready for recordings) | The prologue "Before the First Word" stays a planned cinematic introduction pending production approval (hybrid plan, about 48,500 credits); other films are planned per lab |

## 2. What the Episode 1 pilot does (built and tested; no recordings exist yet)

The **layout is unchanged:** the character portraits, the episode card and the conversational transcript look as they do now. Read-along is added on top.

**One click to hear everything.** One Play/Pause button plays the complete conversation. Students never click individual lines.

**Optional controls, revealed only when a recording exists:**
- A position slider for scrubbing, the time, **speed** (0.75×–2×), **volume** and an **English | Español** track choice.
- **Read along** (a fieldset of radio buttons):
  - **Follow each word** (the default when measured word timings exist): the spoken word is marked with a solid gold background, dark text (9.6:1 contrast) and an underline. Words already spoken stay fully readable; nothing is dimmed.
  - **Follow each speaker:** the speaking line and the speaker's portrait and name are marked.
  - **Just listen:** no marks and no scrolling, so the transcript stays still.
- **Scroll with the conversation** (on by default):
  - The followed word or line is gently scrolled into view (instantly under reduced motion), only while the transcript is open.
  - It never scrolls for 4 seconds after the student scrolls by hand.
  - Turning it off keeps the page where the student put it.
- **↺ Hear this line again:** replays the line being spoken, or the one just heard, from its start. It is optional.

**Vocabulary from the lesson:**
- **Words to know:** an optional, folded preview of the lesson's own vocabulary terms and student-friendly definitions, copied from the lesson file and never newly written.
  - At Language Support Levels 1 and 2 it also shows the other language's term; cognates are marked.
  - It starts open at Level 1.
- **Clickable academic vocabulary:** the first use of each lesson term in the transcript is a real button. It opens the definition right after the word; Escape or a second press closes it.

**Rules that still hold:**
- No autoplay.
- Nothing stored: the mode, scroll setting and track are page memory.
- Never part of SkillScore, the Unit Review, the checklist or achievements, and never a prerequisite.
- The four language-support levels are unchanged.
- Keyboard operable throughout.
- **Screen readers:** the word spans carry no roles, so sentences are read whole. The current line has `aria-current`, and word changes are not announced, because the audio is the content.
- No sideways scrolling at 200% zoom; dark and light themes.

**Sync:** the marks follow the audio's own clock on every animation frame. They stay correct through **pause, rewind, scrubbing and any speed**: tested at 1.5×, and after scrubbing into the middle of a word.

**Tests:**
- `tests/readalong.test.mjs` (7 tests): Python and JavaScript split all 104 scripts into words identically; alignment rules; card and vocabulary markup; isolation.
- `tests/browser/learn_readalong.py` (23 checks): uses a fixture whose audio has a real tone burst for every word at a known time, so the highlight is checked against the actual sound.

## 3. Accurate word timings: research and pipeline

**No estimation.** Word timings are never calculated by dividing a recording's length by its word count. They are measured from the final audio, separately for English and Spanish. A word the measurement misses stays visible but un-highlighted; it is never interpolated. Coverage below 98% is refused, as are times that go backwards or fall outside the word's own line.

**What ElevenLabs offers** (checked Nov 28):

| Source | What it returns | Fits our pipeline | Cost |
| --- | --- | --- | --- |
| **Text to Dialogue "with timestamps"** (API) | Character-level timing for the whole dialogue (`alignment`: `characters`, `character_start_times_seconds`, `character_end_times_seconds`), plus `voice_segments` with `dialogue_input_index` per speaker turn | Yes, when the track is the untrimmed take (`conversation-align.py --dialogue`) | No extra cost (part of the generation). This is an API feature; the website may not export these timings. |
| **Forced Alignment** (API) | `words` [{`text`, `start`, `end`, `loss`}], `characters`, overall `loss`, for an audio file plus its exact transcript; Spanish supported; up to 10 hours | **Recommended:** works for any final track, whichever way it was made (`--forced`) | Same rate as Speech to Text: about **$0.20 per hour** of audio. Episode 1 (about 1 minute per language) costs well under one cent. |
| **Speech to Text (Scribe)** | Recognized words with timestamps | Fallback (`--scribe`): recognized words are matched to the script, and the script's wording is kept | Same rate |

**Forced Alignment notes:**
- Speaker labels must not be sent. `conversation-align.py --text` prints the plain transcript: spoken words only, without names or `[tags]`.
- Each language is aligned against its own final track.

**Pipeline per episode and language:**
1. Generate the dialogue (Text to Dialogue, Eleven v4, approved character voices).
2. `conversation-assemble.py` produces the one final track and its line cues. Assembling clips trims and levels them, so timings must be measured on the final file.
3. **Forced Alignment** of the final track with `--text`'s transcript; `conversation-align.py --forced` validates the result and writes the word timings into the track record.
4. `conversations-build.mjs` copies the timings into the episode file as compact `[line, word, start, end]` entries.
5. Review: a listen-through in **Follow each word** in both languages before `reviewed: true`.

**Running Forced Alignment on Mr. Bennett's Mac** (his key, typed at the prompt and never saved; no paid generation):

```
read -s ELEVENLABS_API_KEY; export ELEVENLABS_API_KEY
python3 tests/tools/conversation-align.py site/data/learn/conversations/u1-conversation-01.json --lang en --text > ep1.en.txt
curl -s -X POST https://api.elevenlabs.io/v1/forced-alignment -H "xi-api-key: $ELEVENLABS_API_KEY" \
  -F file=@u1-conversation-01.en.mp3 -F "text=<ep1.en.txt" > ep1.en.fa.json
```

Then repeat for Spanish (`--lang es`). Alternatively, I can run alignment here if a connector tool for it is available and the cost is approved.

## 4. Episode 1 pilot: next steps (each needs Mr. Bennett's approval)

1. **Character likeness (G8) and voice (G9) approval**, after the auditions.
2. **Episode 1 recording:** English 664 and Spanish 747 characters with Text to Dialogue. The Stage 2 cap of 3,000 credits covers two takes per language.
3. **Assembly and Forced Alignment** of both final tracks, at well under one cent.
4. **Student-centered evaluation of the pilot:**
   - read-along comfort at each display mode and speed;
   - vocabulary use;
   - the four language-support levels;
   - VoiceOver on a district Mac;
   - classroom use without earbuds unless permitted.
5. **Expansion** to the other six Unit 1 episodes, then the remaining 45, only after the pilot review.

## 5. Guided Learning narration (later, needs approval)

The same accurate highlighting can extend to the existing instructional narration (406 Unit 1 clips, recorded with Adam and Marto):
- **Timing:** each clip's text is known exactly, so Forced Alignment per clip gives measured word timings. The 406 clips (about 66,000 characters, roughly 75 minutes) would cost about $0.25 at the Speech to Text rate.
- **Player:** `js/narration.js` already carries word marks. The card and mini players would mark the card's text the same way.
- **Pilot first:** one Unit 1 lesson, with the same progressive disclosure (a single "Follow along" choice).
- **Nothing is generated:** the recordings already exist.

## 6. Design principles for literacy supports

- **Supports for everyone, labels for no one.** Every support is offered to every student. Language-support levels set defaults only; they are never a measure of reading.
- **Progressive disclosure:**
  - With no recording, a Conversation is the same card as before.
  - Read-along controls appear only with a recording.
  - Words to know and definitions stay folded until opened.
- **Academic expectations unchanged:** objectives, readings, checks and speeches are the same for every student.
- **Read, listen, reread:** a student can listen while reading, read alone, replay a line, or change speed, with no penalty and no record kept.

## 7. Decisions (Mr. Bennett, Nov 28)

1. **Default mode:** Follow each word is the proposed default.
2. **Highlight style:** keep the gold background, dark text and underline.
3. **Modes and scrolling:** all three reading modes stay, and automatic scrolling stays optional.
4. **Timing source:** Forced Alignment is the preferred approach. It is pending the recordings and their cost authorization; no recording or alignment has been requested.
5. **Guided Learning narration:** extend the read-along to it after a successful conversation pilot (§5).
6. **Beyond the Lesson:** the seven Unit 1 closing conversations use the same read-along architecture. The Episode 1 opening and closing are piloted together before the others are enabled (`docs/c12/conversations/unit1-recaps/`).

The Episode 1 recording itself still needs the character and voice approvals (G8 and G9) and a separate recording authorization.
