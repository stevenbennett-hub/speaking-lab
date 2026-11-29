# "Before the First Word": production estimate (draft, Nov 27, 2026)

> **Superseded for planning by [`HYBRID_PRODUCTION_PLAN.md`](HYBRID_PRODUCTION_PLAN.md)** (Nov 27, evening). The hybrid plan uses Veo 3.1 Lite at 720p, our recorded voices, lip-sync only on key close-ups and a picture shared by both languages, for about 48,500 credits with retakes and a single-shot pilot of about 8,100 (cap 12,000). This document is kept for comparison.

**For approval only. Nothing is generated or authorized.** The screenplay and storyboard stay drafts, and no paid audio or video may be generated until you approve a stage and its cap. This estimate is separate from the 3,000-credit audition authorization.

## 1. Where the rates come from

The rates come from free cost estimates (`estimate_only`) on Nov 27, on the flow "Speaking Lab · prologue cost estimate only". Nothing was generated or charged, and the account was unchanged (figures in the private production records).

| Item | Settings | Credits |
| --- | --- | --- |
| Veo 3.1 video | 8 s, 1080p, 16:9, no generated audio | **9,696** (1,212 per second) |
| Veo 3.1 Fast video | 8 s, 1080p, 16:9, no generated audio | **4,848** (606 per second) |
| Gemini Omni Flash 1.1 (the Flows default) | 8 s, 720p, with generated audio | 6,087 (not recommended: its voices wouldn't be our characters) |
| Gemini 3 Pro image (reference or start frame) | 1K, 16:9 | **1,218** per image |
| Character voices, Eleven v4 (Text to Dialogue) | per character | **1** per character |
| Lip-sync (sync-lipsync-v3) | needs a real clip and audio | **not estimable yet**: measure it in the pilot |

**Money:** 9,696 credits were quoted as $1.60, so about **$0.17 per 1,000 credits** of your plan's included credits.

**Video lengths:** clips are 4, 6 or 8 seconds long. Shorter clips are assumed to cost the same per second, and the pilot will confirm this.

## 2. What the film needs

**The film:**
- Target length: about 94 seconds, in 8 shots of 9 to 13 seconds each.
- Clips are 8 seconds at most, so each shot is two clips: 16 clips and about **96 generated seconds** per full take.

**Character continuity:**
- The four characters come from Character Bible v0.3, and their likenesses must be approved (G8) before production.
- Each clip starts from an approved start frame plus character reference sheets, with the same anchor descriptions every time.
- Planned images: 4 character sheets, 2 location plates (hallway and classroom) and 16 clip start frames, so **22 images**.

**Voices:**
- The voices are the approved character voices (G9), never voices invented by the video model, so the video is generated without audio.
- The dialogue is recorded with Text to Dialogue (Eleven v4): **808 English + 909 Spanish = 1,717 characters**.

**Bilingual delivery:**
- **One picture** serves both languages, with an English and a Spanish dialogue mix.
- Where a face speaks on screen, each language needs its own lip-sync. The cheapest plan, and the one I recommend, avoids that: speaking happens in wide shots, over the shoulder, or with mouths otherwise not in view, as the storyboard largely allows. Lip-sync is then used only where a close-up truly needs it.

**Captions and transcript:**
- English and Spanish WebVTT files, written from the approved script and timed by hand: **0 credits**.
- An optional automatic timing check is not included.
- The described-video track and the transcript come from the script as well.

**Retakes:** generated video usually needs several attempts per clip. The plan below assumes **2.5 takes per clip** for video, **1.5** for images and **2** for voices.

**Classroom policy in every prompt** (your Nov 27 wording for shot 05):
- personal phones put away in accordance with school policy;
- no earbuds visible;
- audience laptops closed during presentations, except where an approved accommodation requires otherwise.

**Other production rules:**
- The teacher stays off camera and unvoiced.
- No text is generated on screen. The agenda is added in editing.

## 3. Estimate by approach (credits; lip-sync excluded)

| | **A. Illustrated motion** (approved stills with camera moves in editing; no generated video) | **B. Veo 3.1 Fast** (recommended for video) | **C. Veo 3.1** (full quality) |
| --- | --- | --- | --- |
| Continuity images | 14 × 1,218 × 1.5 ≈ 25,600 | 22 × 1,218 × 1.5 ≈ 40,200 | 40,200 |
| Video (96 s per take × 2.5 takes) | 0 | 96 × 606 × 2.5 ≈ 145,400 | 96 × 1,212 × 2.5 ≈ 290,900 |
| Voices, both languages (× 2 takes) | 3,400 | 3,400 | 3,400 |
| Captions and transcript | 0 | 0 | 0 |
| **Total** | **≈ 29,000** | **≈ 189,000** | **≈ 334,500** |
| Share of the credits left this month (Nov 27) | 8% | 54% | 96% (not practical this month) |

**Lip-sync** is added only if close-ups need it, per language. I'll measure the rate on the pilot clip before you decide.

**One take with no retakes** (the absolute minimum):
- A: about 17,000 + 1,700;
- B: about 26,800 + 58,200 + 1,700 = **86,700**;
- C: about 145,000.

**For comparison:**
- the Unit 1 narration scripts are 66,212 characters;
- the planned Unit 1 Conversations audio is up to 18,500 credits.

## 4. What I recommend

1. **Approve the likenesses (G8) and voices (G9) first.** The auditions come before any film work.
2. **Pilot one shot** (shot 05, the classroom shot that shows the phone, earbud and laptop policy):
   - 3 images, 12 seconds of Veo 3.1 Fast (two clips) and the shot's dialogue (221 characters);
   - about **11,100 credits**, with a proposed **cap of 20,000** that covers one retake and a lip-sync measurement.
3. **Then decide between A and B** for the full film after watching the pilot. B's cap would be **190,000**, best spread across billing periods; A is a low-cost fallback that keeps the same story.
4. **The optional Unit 6 finale coda "One Thing at a Time"** (ChatGPT, Nov 27; 630 dialogue characters; `docs/c12/conversations/unit6/`) and the Unit 6 callback scene would get a separate estimate after the prologue.

## 5. Records

Every paid batch would go in the private production ledger, the same as narration, with:
- the authorization and estimate;
- the credits used and the generation ids;
- the balance before and after.

Nothing is retried automatically, and every stage stops at its cap.
