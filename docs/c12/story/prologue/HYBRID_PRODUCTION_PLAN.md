# "Before the First Word": affordable hybrid production plan (draft, Nov 27, 2026)

**Decision (Mr. Bennett, Nov 27):** he supports the hybrid approach. After the likeness (G8) and voice (G9) approvals, he may authorize the 12,000-credit comparison pilot (§5). It will be evaluated on naturalness of dialogue, character consistency, facial expression, lip-sync and visual quality before any full-film production. ChatGPT prepares the starting frames. **Not yet authorized.**

**For approval only. Nothing is generated.** Every rate below comes from a free ElevenLabs cost estimate (`estimate_only`) on the flow "Speaking Lab · hybrid film cost estimates only (Nov 27, nothing generated)". The account was unchanged (figures in the private production records). This plan replaces the full-video approaches in `PRODUCTION_ESTIMATE.md`, which cost about 189,000–334,500 credits.

**Ground rules (Mr. Bennett, Nov 27):**
- **The complete dialogue stays.** Not one line is shortened or removed: 20 lines, 808 English and 909 Spanish characters.
- **The approved character voices** carry every line, with natural performances recorded with Text to Dialogue.
- **720p source with a 1080p export**, if the quality holds.
- **Target:** 40,000–60,000 credits per 90-second film, dialogue included.

## 1. Verdict

**The target is realistic: about 48,000 credits with retakes, and about 28,000 for one clean take of everything.** It depends on three choices:
1. **Veo 3.1 Lite at 720p for motion.** It costs 182 credits per second against 606 for Veo 3.1 Fast. The motion starts from ChatGPT's reference frames (image to video), which hold the characters' appearance.
2. **Lip-sync only for three key speaking moments**, about 12 seconds per language: Jordan's two vulnerable lines and Maya's closing line. Every other line is heard over shots where mouths aren't the focus: wide, over-the-shoulder, back or profile, listening reactions and cutaways. Those shots serve both languages, so they're generated **once**.
3. **Upscaling to 1080p locally** (free, with ffmpeg's Lanczos filter) instead of Topaz, which would cost about 43,000 credits for 55 seconds.

**The unknown is quality.** Veo 3.1 Lite's character consistency and the lip-sync's realism on these characters are unproven. A **one-shot pilot** (§5) settles both for about 7,000–12,000 credits before the full film is committed.

## 2. Models compared (free estimates, Nov 27)

**Video from a starting frame** (image to video; the frame comes from ChatGPT's approved references):

| Model | Estimate (settings) | Per second | Keeps the character's look? | Notes |
| --- | --- | --- | --- | --- |
| **Veo 3.1 Lite** | 1,454 (8 s, 720p, no audio) | **182** | Good from a start frame; to be shown in the pilot | **Recommended** for motion and environment shots |
| LTX 2 Fast | 1,454 (6 s, 1080p, with audio) | 242 | Fair | Cheap; its generated audio would be discarded |
| Runway Gen-4 Turbo | 1,515 (5 s, 720p, silent) | 303 | Good | **Fallback** if Lite drifts |
| Gemini Omni Flash 1.2 | 4,274 (8 s, 720p, audio) | 534 | Good | Its voices aren't ours |
| Veo 3.1 Fast | 4,848 (8 s, 720p or 1080p, silent) | 606 | Very good | Over budget for a whole film |
| MiniMax H3 | 3,939 (5 s, 2K) | 788 | Good | Too costly |
| FLUX 3 video | 5,151 (5 s, 720p, audio) | 1,030 | — | Too costly |
| Seedance 2.5 | 16,804 (5 s, 720p, audio) | 3,361 | — | Far too costly |
| Veo 3.1 (full) | 9,696 (8 s, 1080p) | 1,212 | Excellent | Earlier estimate, for reference |

**Our recorded voices driving the picture.** These models use the audio we supply, so the approved voice and performance are kept exactly. The rates were measured with a 22-second narration clip:

| Model | Input | Estimate (22 s of audio) | Per second | Keeps the look? | Notes |
| --- | --- | --- | --- | --- | --- |
| **Veed Lipsync 2** | existing video + our audio | 9,259 | **≈ 421** | Very good: only the mouth changes on footage we already approved | **Recommended** for the key close-ups |
| Sync Lipsync 2 Pro | video + audio | 11,018 | ≈ 501 | Very good | Alternative |
| Sync 3 | video + audio | 17,592 | ≈ 800 | Very good | Higher cost |
| **HeyGen Avatar 6 Turbo** | still frame + audio | 6,666 | **≈ 303** | Good for a face; less body motion | Cheapest talking close-up. **Compare it in the pilot** |
| Creatify Aurora 2 | still + audio | 13,065 | ≈ 594 | Good | |
| Creatify Aurora | still + audio | 18,665 | ≈ 848 | Good | |
| Veed Fabric 1.0 | still + audio | 26,664 | ≈ 1,212 | Good | Too costly |
| LTX Audio-to-Video | still + audio | (clips of 20 s at most) | — | — | Not estimated: the test clip was 22 s |

The lip-sync estimates used a 55-second source video. Whether they are billed by the audio or the video length, the plan trims each source clip to the line's own length first, so the cost follows the line either way.

**Sound and pictures:**

| Item | Estimate |
| --- | --- |
| Voices: Text to Dialogue, Eleven v4 | 1 credit per character: English 808, Spanish 909 |
| Background music, 95 s instrumental (Music v2.5), shared by both languages | 2,879 |
| Ambience loop, 30 s (Sound Effects v3) | 364 per location |
| One still image (Nano Banana 2, 1K), fallback only (ChatGPT supplies the frames) | 609 |
| 720p → 1080p upscale with Topaz | 43,026 for 55 s, so **not used**: local Lanczos upscale instead (free) |
| Camera moves on stills (push-ins, pans) | free, done in editing |
| Captions and transcript (English and Spanish), written from the script | free |

## 3. Shot by shot (picture shared; English and Spanish costs)

The rates used: Veo 3.1 Lite 182/s; Veed Lipsync 2 about 421/s. The lip-sync seconds are estimated from the line lengths (about 15 characters per second). Hold shots are approved stills with a camera move.

| Shot | Time | Lines (who) | Picture: shared by both languages | Shared (cr) | Lip-sync EN (cr) | Lip-sync ES (cr) |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | 0–9 | Mateo, Jordan | Wide hallway establishing shot (Lite 8 s) with a 1 s hold. Jordan seen from behind and in profile with his schedule; Mateo enters. Lines are heard over the wide shot. | 1,456 | — | — |
| 02 | 9–21 | Jordan, Mateo | Medium two-shot over Mateo's shoulder (Lite 8 s), then a 4 s push-in hold. **Key moment:** Jordan's "Put me in front of thirty people?" | 1,456 | 5 s · 2,105 | 6 s · 2,526 |
| 03 | 21–34 | Maya (long line) | Over Maya's shoulder toward Imani, who is listening (Lite 8 s), then a 5 s hold on the folded overview, with no legible text. | 1,456 | — | — |
| 04 | 34–46 | Imani, Maya, Imani | Imani looks toward the door (Lite 4 s), then reaction holds of 8 s. | 728 | — | — |
| 05 | 46–58 | Mateo, Maya | Classroom wide: four at desks, phones put away, no earbuds, laptops closed (Lite 8 s), then a 4 s hold. The agenda is added in editing. | 1,456 | — | — |
| 06 | 58–70 | Maya, Jordan, Maya | Pair practice in profile (Lite 8 s), then a 4 s hold with Mateo and Imani in the background. | 1,456 | — | — |
| 07 | 70–82 | Jordan, Maya | **Key moment:** a close shot of Jordan (Lite 8 s, lip-synced) saying "I like movies…", then Maya listening (a 4 s hold). | 1,456 | 5 s · 2,105 | 5 s · 2,105 |
| 08 | 82–94 | Mateo, Jordan, Maya | The hallway again, matching the opening angle and reusing shot 01's environment plate (Lite 8 s). **Key moment:** Maya's "One day at a time"; the film ends on the open doorway. | 1,456 | 2 s · 842 | 2 s · 842 |
| Cutaways | — | — | Lockers, doorway, desks (two clips of 4 s), reused in both languages | 1,456 | — | — |
| **Subtotal (one take)** | | | about 68 s of motion; about 26 s of stills with camera moves | **12,376** | **5,052** | **5,473** |

**Spanish timing:** the Spanish runs about 12% longer than the English. Holds and cutaways stretch in each language's edit at no cost. Only the three lip-synced moments are language-specific footage.

## 4. Budget

| Line | One take | With retakes (planning cap) |
| --- | --- | --- |
| Motion video, shared (Veo 3.1 Lite) | 12,376 | × 2 = **24,752** |
| Lip-sync, English and Spanish (Veed Lipsync 2) | 10,525 | × 1.5 = **15,788** |
| Character dialogue, English and Spanish (Text to Dialogue, complete) | 1,717 | × 1.5 = **2,576** |
| Background music (one track, both languages) | 2,879 | × 1.5 = **4,319** |
| Ambience (hallway and classroom loops) | 728 | × 1.5 = **1,092** |
| Reference frames and starting frames | 0 (ChatGPT) | fallback 6 × 609 = 3,654 only if needed |
| 1080p export, captions, editing | 0 (local) | 0 |
| **Total** | **≈ 28,200** | **≈ 48,500** (≈ 52,200 with the fallback frames) |

**What makes it fit:**
- **Reuse:**
  - the picture is shared by both languages;
  - the hallway plate is used in shots 01 and 08;
  - the cutaways serve several shots;
  - one music track serves both languages.
- **Picture only:** the video models don't generate audio, because their voices wouldn't be ours.
- **How costs would rise:**
  - Runway Gen-4 Turbo instead of Lite would add about 16,500 with retakes, for about 65,000 in total;
  - Veo 3.1 Fast would add about 57,000, which is over budget;
  - using HeyGen Avatar 6 Turbo for the close-ups would save about 4,000.

## 5. Recommendation: a single-shot pilot first (needs your approval)

**Shot 07,** the emotional center, with Jordan's close-up in both languages, so it tests everything that could fail:

| Step | Credits |
| --- | --- |
| Jordan close-up, Veo 3.1 Lite 8 s from ChatGPT's starting frame | 1,456 |
| Maya listening, Lite 4 s | 728 |
| Shot 07's dialogue, English and Spanish (Text to Dialogue) | 188 |
| Lip-sync of Jordan's line, English and Spanish, with Veed Lipsync 2 | ≈ 4,210 |
| The same line, English only, with HeyGen Avatar 6 Turbo from the still (a comparison) | ≈ 1,515 |
| **Total for one take** | **≈ 8,100** |
| **Proposed cap** (one retake of the weakest step) | **12,000** |

**What we learn:**
- whether Lite keeps Jordan's likeness from ChatGPT's frame;
- which lip-sync looks more natural;
- the exact lip-sync billing basis;
- whether the local 720p → 1080p upscale looks acceptable.

**Before the pilot:** approve the likenesses (G8) and voices (G9), from the auditions.

**After the pilot:** approve the full-film cap of 50,000 credits for both languages, or adjust it.

## 6. Safeguards (unchanged)

**Content:**
- Every line of the screenplay is kept, in order.
- The teacher stays off camera.
- Shot 05 uses your phone wording, with no earbuds and closed laptops.
- No legible invented text: the agenda and overview are added in editing.
- No real school identifiers.

**Delivery:**
- No autoplay.
- English and Spanish captions and transcripts are written from the script.
- A described-video track comes from the shot directions.

**Records:** every paid step is recorded in the private production ledger, with the authorization, estimate, credits, generation ids and balances before and after. Nothing is retried automatically, and every stage stops at its cap.
