# Phase E planning: Speaking Lab Conversations (v0.3, Nov 27, 2026, draft)

**Goal (Mr. Bennett):** an authentic conversational educational podcast, not textbook narration.

**Workstream:** a separate creative production workstream that does not interrupt Phase C or Phase D.

**Status:**
- No audio has been generated, and nothing paid is authorized until Mr. Bennett approves the projected cost (§5).
- Likenesses, identities and audio stay draft (G8/G9). Mr. Bennett selected the voice candidates on Nov 27; they are candidates until the auditions are approved.
- **Adam and Marto remain the formal instructional narrators**, unchanged.

**Sources:**
- ChatGPT's character production package is kept unchanged in [`characters/v0.3/`](characters/v0.3/): Character Bible v0.3, the cast registry, 24 audition lines, the seven Unit 1 conversations (byte-identical to C10.11A), the Episode 1 production specification and four portrait reference crops (627 × 627).
- The 2.5 MB master contact sheet and the package's preview HTML are not committed. They remain in the package.
- v0.2 is kept in [`characters/`](characters/) as history.

## 1. Cast (draft canon, instructor-selected voices)

| Character | Role | Age, grade | Background | Voice candidate | ID |
| --- | --- | --- | --- | --- | --- |
| Jordan | Primary host | 17, junior | African American | Marcos | `MjDkeH2x9hCiWKXZtUPc` |
| Maya | Primary host | 17, junior | Hispanic/Latina | Veronica | `86U1Fs5aPKKkDKi9PRxz` |
| Imani | Recurring guest | 18, senior | African American | River | `wkqe33083YLBV35we7yB` |
| Mateo | Recurring guest | 16, sophomore | Hispanic/Latino | Carlos | `AsHHje51j2aYdrvLDHfG` |

The personalities, visual anchors, growth arcs and the six-chapter semester arc are in `characters/v0.3/CHARACTER_BIBLE_v0.3.md`. All seven Unit 1 episodes are Jordan and Maya conversations; Imani and Mateo begin in later units.

## 2. Voice verification (Nov 27, from the ElevenLabs voice catalog; free metadata only, no audio generated)

| Voice | Found | Catalog description and labels | Fit and risks for the audition to settle |
| --- | --- | --- | --- |
| Marcos (Jordan) | Yes, shared library voice (professional) | "African American male from the semi south. Great for narration, explainer videos, commentary." English, American accent, **middle-aged** | Background matches. The voice is labelled middle-aged, so it may sound older than 17. Check youthfulness, warmth and humor in the audition. |
| Veronica (Maya) | Yes, in this workspace's voices | "Female English-speaking voice with a Puerto Rican accent." English, narrative storytelling, pleasant, **middle-aged** | Labelled middle-aged. It is an English voice with a Puerto Rican accent. Decide whether that accent fits Maya (Wyandotte's Latino community is largely Mexican-American) and avoid any sense of a forced regional stereotype. |
| River (Imani) | Yes, shared library voice | "Warm, reassuring feminine American voice … gentle real-talk energy." English, African American accent, **young** | Closest age and background match. It is described as a social-media and wellness voice, so check the grounded, thoughtful tone. |
| Carlos (Mateo) | Yes, shared library voice (professional) | "Carlos Professional Voice – This is my voice in the studio with professional microphone." **No language, age, gender or accent labels.** | Least documented. Age, accent and Spanish quality are unknown, and Mateo is 16. Audition before committing. |

**Language:**
- All four are catalogued as English voices; Carlos has no labels.
- Spanish episodes would use a multilingual model (v4, v3 or multilingual v2) speaking Spanish with each character's voice. Pronunciation, accent and naturalness in Spanish are unverified until the auditions.
- If a voice's Spanish is weak, the options are a different Spanish voice for that character (less continuity) or English-only audio for that character with a Spanish transcript. This is your decision after the auditions.

**Availability and use:**
- The account's plan includes commercial-use rights. Shared library voices are usable on paid plans.
- A library voice's owner can remove or restrict it. Before production, add the four to the workspace's voices: 1 of 160 slots is used, and adding is free.
- Re-check that each voice is still available before each batch.
- Nothing is cloned from students. All four are adult synthetic voices portraying fictional students, as the bible requires.

## 3. Methods: dialogue generation vs individual voice generation

| | **Text to Dialogue** (one request with the whole conversation, one voice per turn) | **Per-turn TTS** (one request per line, assembled in a mix) |
| --- | --- | --- |
| Conversational chemistry | **Best.** The model hears the whole exchange, so turn-taking, reactions, tone continuity and timing tags such as [jumping in] and [laughs] land naturally. | Each line is performed alone. Reactions and timing can sound stitched, and pauses are set by hand. |
| Models | Eleven v4 (recommended by ElevenLabs) or v3 | v4, v3 or multilingual v2 (Adam and Marto's model) |
| Limit | About 2,000 characters per request. Every Unit 1 episode is 620–772 characters per language, so one request per episode per language fits. | None that matters here |
| Fixing one line | Regenerate the episode. In the ElevenLabs website, up to 2 free regenerations are available for identical text and settings. | Regenerate only that line, which is cheaper. |
| Exact script and speaker order | Kept: one input per turn, in order | Kept |
| Tools available here | **Not available through this session's ElevenLabs tools.** It would be run in the ElevenLabs website (Studio or Text to Dialogue), or by Mr. Bennett with his own key in the local toolkit. | Available here: speech nodes plus a Composition node for the mix. |
| Credits (verified Nov 27 with free cost estimates) | 1 credit per character (v3 and v4, the same rate on the website) | 1 credit per character for v4, v3 and multilingual v2 (each estimate: 75 characters cost 75 credits, about $0.012) |

**Recommendation: Text to Dialogue with Eleven v4**, one request per episode per language. It gives the most natural chemistry for a podcast feel, costs the same per character, and the website's free regenerations soften retakes.
- **Fallback:** per-turn v4 with a Composition mix, if a single line needs repeated fixes or Text to Dialogue isn't practical.
- **Use one method per episode.** Never mix methods inside an episode.
- **Mastering:** about −16 LUFS integrated, true peak ≤ −1 dBTP (to be measured, not assumed); no music by default; gentle turn gaps; no spoken speaker labels.

## 4. Character counts (spoken text only; tags and overhead excluded)

| Item | English | Spanish | Total |
| --- | --- | --- | --- |
| Auditions (4 characters × 3 lines × 2 languages = 24 lines) | 737 | 762 | **1,499** |
| Episode 1, "Is Anybody Actually Listening?" (Maya and Jordan, 7 turns) | 664 | 747 | **1,411** |
| Episodes 2–7 (Jordan and Maya, 6–7 turns each) | 3,966 | 4,270 | **8,236** |
| All of Unit 1 (7 episodes) | 4,630 | 5,017 | 9,647 |

## 5. Projected credit estimate (for approval; nothing is spent)

The rate is 1 credit per character on every candidate model, verified Nov 27. Audio tags add a few characters per line. Each cap below includes room for a second take, and there are no automatic retries beyond the cap.

| Stage | Base (one take) | Proposed cap | What it buys |
| --- | --- | --- | --- |
| **1. Auditions**, English and Spanish, all four characters | 1,499 | **3,000** | One take of all 24 lines, plus a second take of weak lines or a model comparison (v4 vs multilingual v2) |
| **2. Episode 1** in both languages, Jordan and Maya | 1,411 | **3,000** | Two full takes per language with Text to Dialogue |
| **3. Episodes 2–7** in both languages (after Episode 1 is approved) | 8,236 | **12,500** | One take each, plus about 50% for retakes |
| **Total for all of Unit 1 Conversations** | **11,146** | **18,500** | |

**Account (Nov 27):**
- The account figures are kept in the private production records (not in the repository); the 18,500-credit cap fits within what remains.
- The Unit 1 narration ledger is unaffected. Conversations would get their own section of the private ledger, with the same records as narration: authorization, estimate, credits, generation ids, and the balance before and after.

**Order and gates:**
1. You approve the Stage 1 cap. After the auditions, you approve the voices (G9), with a fluent Spanish reviewer for the Spanish lines.
2. You approve the Stage 2 cap. After Episode 1, you approve the pilot, after listening and a test in district Chrome on a Mac with VoiceOver.
3. You approve the Stage 3 cap.

Each stage needs its own authorization.

## 6. Episode data, player and guardrails (unchanged in intent)

- **Episodes:** each has an id `u1-conversation-0N`, objectives, source cards, a callback, the bilingual script and its turns (kept byte-for-byte; any change is a new version and goes to review), a transcript, and audio entries only after a ledger batch.
- **Player:** `js/narration.js` stays the only player. It never autoplays, keeps the transcript always available, and offers an optional listening placement before the first Guided Learning card (per the package; never duplicated in the daily flow).
- **Integration** into the site is a separate approval after the pilot.
- **Guardrails:**
  - Phones and earbuds follow the classroom technology policy.
  - No invented statistics.
  - No required personal disclosure.
  - No names attached to existing artwork.
  - The portraits are reference crops, and likeness approval is pending.

## 7. Open decisions for Mr. Bennett

1. Approve the Stage 1 audition cap (3,000 credits). Nothing is generated before that.
2. Decide on Maya's voice accent (Puerto Rican English) and on the two middle-aged labels, Marcos and Veronica, after hearing the auditions.
3. Choose Text to Dialogue in the ElevenLabs website, which I'd prepare as exact paste-ready inputs, or have me run per-turn generation here.
4. Approve likenesses: the four portrait crops in `characters/v0.3/portraits/`.

## 8. Storytelling direction (Mr. Bennett, Nov 27)

**Shared universe.** Speaking Lab Conversations and Beyond the Podium will share one fictional universe with Jordan, Maya, Imani and Mateo.

**How the characters grow:**
- Early on, they reflect the uncertainty and overwhelm many students feel when they learn they must take Speech.
- Their growth across the semester is gradual, authentic and imperfect, with realistic teenage struggles, mistakes, empathy, courage, integrity and responsible communication.
- By Unit 6, students should see communication as more than public speaking. It is understanding others, building relationships, taking responsibility and contributing to their communities.

**What this means now:**
- **Kept intact:** the seven Unit 1 conversation scripts (byte-for-byte), until the revised storytelling plan is reviewed.
- **Beyond the Podium:** the published Episode 1 film and its transcript stay exactly as they are. The site's rules forbid inventing new lines or characters in that episode. The shared universe applies to future episodes, which need their own approval.
- **Remember the Journey:** `site/data/learn/review/u1.json` now holds a draft character version, `journey.characterDraft`, which is a Jordan-and-Maya reflection. The page does not show it, and the narrator version remains the fallback. It is shown only after the storytelling plan, G8 and G9 are approved.

## 9. Auditions (authorized Nov 27, up to 3,000 credits): status

- **Not yet generated.** The first paid request was refused by this session's safety check and was not retried. Nothing was spent, and the ledger records the authorization with 0 spent.
- **Inputs are ready:** `docs/c12/voice/auditions.json` holds the 24 lines with voice ids and the model (Eleven v4, one take each, 1,499 characters).
- **Listening gallery:** `tools/review/audition-gallery.html` plays the files named in that manifest, either from an `auditions/` folder next to it or chosen with the file picker. It rates the six criteria per voice and language, and copies the ratings as text. It is also shipped in the review kit.
- **Episode 1:** the Text to Dialogue inputs for the ElevenLabs website are prepared in `docs/c12/voice/episode-01-text-to-dialogue-inputs.json` (Maya opens and Jordan responds; English 664 and Spanish 747 characters; Eleven v4). They are not to be generated without separate authorization.

## 10. Unified storytelling (Nov 27)

Season One planning and the first-day prologue "Before the First Word" are in [`STORYTELLING_PLAN.md`](STORYTELLING_PLAN.md), which includes the themes per unit, how the pieces connect, review flags and integration rules. The prologue needs its own estimate and authorization: about 1,717 voice credits, plus video. It is not covered by the audition cap.

## 11. Transcript-first Conversations (built Nov 27, draft)

**Decision (Mr. Bennett, Nov 27):** build the transcript-first experience for Unit 1 now, without waiting for audio.

**Where it appears:**
- Each Unit 1 concept lesson opens with an optional episode card on its first card, in Guided Learning and on the concept page alike.
- It never appears on review placements, later cards or the end panel.
- It adds no navigation step and no assignment.

**What the card shows:**
- **Identity:** the series and episode number, the two characters' portraits (reference crops; likeness approval G8 pending) and names, and the title.
- **Purpose and continuity:** today's goal, plus "Continues from Episode N".
- **The conversation:** the transcript sits inside a `details` element, so it opens with one click. The other language is one more click away, and it starts open at Language Support Level 1. Audio tags such as `[pause]` read as a short italic stage note.
- **Reflection:** optional questions with the note "You don't need to write or share your answers." Unit 1's questions are Claude's draft; Units 5 and 6 carry ChatGPT's.
- **Teacher view only:**
  - the continuity note, aligned cards (links), language and college objectives, and the draft status;
  - the registry page `#/conversations`, listing all 52 lessons.

**Audio states:**
- With no recording, there is no player at all and the transcript is the experience.
- A recording would use `audio.<lang> = {present, reviewed, rev}` and play only through `js/narration.js`, the only narration player, under the same rules: no autoplay, unreviewed recordings only on a local copy, stale recordings never.

**Never:**
- stored, scored or counted: SkillScore, the Unit Review, the checklist, achievements and progress never read it;
- autoplayed;
- a prerequisite;
- required.

**Data:**
- `site/data/learn/conversations/` (registry plus the 7 Unit 1 episodes) and `site/media/conversations/portraits/`.
- These are generated by `node tests/tools/conversations-build.mjs` from ChatGPT's packages, with turns kept byte-for-byte. `--check` is tested.
- The production filter leaves all of it out until the registry and each episode are approved in both languages.

**Packages kept unchanged:**
- Unit 1: `characters/v0.3/`
- Units 3–6: `conversations/unitN/`, with Unit 6's optional finale coda.
- Extended Learning: `conversations/extended/` (optional enrichment, no class day).
- Each package's character registry and portraits are byte-identical to v0.3.
- Unit 2: `conversations/unit2/` (received Nov 27 evening; checksums, character registry and portraits verified).

**Scale:**
- All 52 conversations (104 English and Spanish scripts) are in the repository. The registry runs in class-day order. Extended Learning follows the site's catalog order (toast 3, awards 4), while ChatGPT's package numbers awards 03 and toast 04: this is flagged for you (I-65), and neither side is changed.
- **Reflection (Nov 27, Mr. Bennett):** students see one question per conversation by default, chosen not to repeat the script's closing question. Any extra questions are shown to the instructor only. Unit 1's questions are Claude's draft; Units 5, 6 and Extended Learning use ChatGPT's single question; Units 2–4 have none beyond the script's own closing question.
- **Only Unit 1 is active** on the site as the draft pilot. Units 2–6 and Extended Learning stay in the planning registry.
- Adding a unit to the site is one line (`SITE_UNITS`) after the Unit 1 pilot review.

**Audio:** none generated for any unit. The auditions follow the website worksheet (`Voice-Audition-Worksheet.html` in the review kit). Episode 1 and later recordings each need separate authorization.

**Tests:** `tests/conversations.test.mjs`, `tests/voice-auditions.test.mjs` and `tests/browser/learn_phase_e.py` (19 checks).

## 12. Podcast-style listening: one complete track per language (architecture, Nov 27; nothing recorded)

**Goal (Mr. Bennett, Nov 27):** a continuous, natural, multi-character conversation, inspired by NotebookLM. A student presses **one Play** and hears the whole conversation, never clicking line by line.

**Tracks:**
- Each episode has **one complete English track** and **one complete Spanish track**.
- Individual voice clips are production assets only.

**What the student sees** (built, tested with fixture tones; shown only when a recording exists):
- One primary **Play/Pause**.
- A **position slider** for progress and scrubbing, with the time.
- **Speed** (0.75×–2×) and **Volume**.
- An **English | Español** choice. Changing it stops the old track, and the transcript follows the chosen language.
- An optional **synchronized transcript** (the "Read the conversation" section). The turn being spoken is marked: shaded, with a thicker bar, bold and `aria-current`.
- **Speaker highlighting:** the current speaker's portrait gets a ring and a bold, underlined name, so color is never the only cue. Transitions are turned off under reduced motion.
- **Reliable and quiet:** no autoplay, and nothing is stored. The track choice and the position are page memory only. Leaving the page, changing the page language or starting other media stops or pauses the track.
- **Accessible:** the transcript is always available, and playback never affects SkillScore or progress.

**The player:**
- `js/narration.js` remains the **only** player, with a new `kind: "episode"`.
- The same rules apply: same-site `media/narration/conversation/<id>.<lang>.mp3` only; unreviewed recordings play only on a local copy; stale recordings never play; one audio element, so recordings never overlap.

**Production → final track** (`tests/tools/conversation-assemble.py`; no service is called):
- **A. Text to Dialogue (recommended):** one take of the whole conversation, with natural turn-taking, reactions and audio tags. The tool reads the take's `voice_segments` timing and writes a cue for each turn.
- **B. One clip per turn (fallback):**
  - edge silence is trimmed and each turn is leveled;
  - turns are joined with natural pauses: 300 ms, or 450 ms after a question, both adjustable;
  - cues come from the clip lengths.
- **Both:**
  - two-pass loudness normalization to about −16 LUFS, true peak −1 dBTP;
  - mono 44.1 kHz MP3 at 128 kb/s;
  - a record `docs/c12/conversations/audio/<id>.<lang>.json` with `rev` (the transcript hash, so a script change makes it stale), `duration`, `cues`, `method` and `reviewed: false`.
- `tests/tools/conversations-build.mjs` merges these records into the episode files. `present` is set only when the reviewed MP3 is in `site/media/narration/conversation/`, and unreviewed recordings are never committed.

**Performance guidance for recording** (so it never sounds like two people reading a textbook):
- **Method:** prefer Text to Dialogue, so each line hears the one before it.
- **Tags:** keep the scripts' tags such as `[pause]`, `[laughs]` and `[jumping in]`. Add light reactions only where a script already implies them, and never add words.
- **Voices:** keep each character's voice and personality from the Character Bible. Steady voice settings (stability about 0.5) keep the delivery natural.
- **Takes:** listen to the full take before accepting it. Natural overlaps and short reactions are better than evenly spaced lines.

**Tests:**
- `tests/conversation-audio.test.mjs`: assembly with generated tones, both methods; the player's episode markup; the data contract.
- `tests/browser/learn_phase_e_player.py` (19 checks, fixture tracks): no autoplay, one Play, marks, scrubbing, speed, volume, track switching, keyboard, reduced motion, 200% zoom, nothing stored.

**Before production:** auditions (G9), likenesses (G8), then the Episode 1 pilot, which needs its own authorization (Stage 2, up to 3,000 credits for both languages).

## 13. Read-along podcasts and literacy (Nov 28)

All 52 Conversations become interactive bilingual read-along podcasts, piloted with Unit 1, Episode 1. The pilot covers:
- word-by-word highlighting from measured timings;
- three display modes;
- line replay;
- the lesson's vocabulary in the transcript.

Films are reserved for situations where seeing the performance teaches something. Details, research and the pilot steps are in [`READALONG_LITERACY_PLAN.md`](READALONG_LITERACY_PLAN.md).
