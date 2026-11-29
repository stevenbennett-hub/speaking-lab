# Online staging for Unit 1: deployment plan and pre-publication review (v3, Nov 28, 2026)

**Status:** prepared, not published.
- No repository was created, nothing was pushed, and no workflow was changed or run.
- The two remote repositories were only read.
- Every publishing step in §5 waits for Mr. Bennett's explicit approval.

**Goal:** experience the complete Unit 1 student journey online: audio playback, synchronized reading, navigation, storytelling and pacing. Then refine and approve Unit 1 before the remaining units are built.

## 1. Decisions applied (Mr. Bennett, Nov 28)

| | Decision | Done |
| --- | --- | --- |
| D0 | Use the existing `stevenbennett-hub/speaking-lab-preview` | Inspected read-only (§2). The replacement workflow is `docs/preview/preview.yml` |
| D1 | Review and approve the 406 Unit 1 recordings in batches | Review page in the kit plus a staging tool; see `docs/c12/audio/UNIT1_AUDIO_APPROVAL_PACKAGE.md` §2 |
| D2 | Likenesses approved before portraits are shown publicly | Portraits, casting references and the galleries that embed them are moved **out of the repository** to a private folder (hash list in `docs/c12/characters/PRIVATE_LIKENESS_ASSETS.sha256`). Cards show name badges. Private review builds still show the portraits |
| D3 | Include the fictional Learning Insights prototype | The preview build adds it at `insights/learning-insights.html`, labelled FICTIONAL; never in production |
| D4 | Build-version banner, Canvas safeguards, noindex | The banner shows "Build preview-u1-rc1 · commit · date". Canvas links are stopped in the preview and the bar says why. `noindex, nofollow` goes on every page |
| D5 | A specific reviewed release candidate | `preview-u1-rc2` (§4), prepared locally as a tag. It replaces rc1, which still held the production accounting |
| D6 | Production accounting private (Nov 28 afternoon) | The ElevenLabs ledger, balances and flow/node/generation ids moved to `../speaking-lab-private/production/`; the tree is scanned by `tests/production-privacy.test.mjs`, and the site by the pre-publication check |

## 2. What the remote repositories hold today (read-only check)

- **`speaking-lab` (public):**
  - `main` is "Official Release" (`11bffe8`); `dev` is "RC3" (`df4b21c`).
  - **None of the 87 local commits since RC3 are public.** That includes all C12 work, artwork packages, conversations and the Learning Insights prototype.
- **`speaking-lab-preview` (public), `.github/workflows/preview.yml` (`57d870b`, Nov 24):**
  - It builds the **moving `dev` branch**.
  - It runs on manual start **and whenever its own workflow file is pushed**.
  - There is no schedule. The 3-hour schedule ChatGPT saw was in this repository's old proposal (`deploy-preview.yml`, now removed).
  - **Effect:** today it would publish RC3, and replacing the file by a push would publish immediately. The replacement removes the push trigger, so updating it never publishes by itself.

## 3. Pre-publication review: published site, repository content and history

**1. The site to be published** (`tools/preview/prepublish-check.mjs`, run on the prepared preview). It passed. The check fails a build on any of these:
- credentials or tokens; email addresses or phone numbers;
- graded exit-ticket items or formal assessment material;
- private likeness files, matched by hash, or any portrait before G8;
- narration that isn't approved;
- an instructor review build;
- a wrong `preview.json` or a missing noindex;
- insights data not labelled FICTIONAL.

It runs inside the workflow before every upload.

**2. Repository content and history** (all 87 unpublished commits, every added file and every line added):
- No credentials, tokens or keys.
- No student names, records or grades. The only email and phone number are fictional test fixtures (`a.b@example.com`, `913-555-0100`) that check the validator rejects them.
- No narration recordings, formal assessment banks or exit-ticket items were ever committed. The pilot exit ticket stayed private.
- **Production accounting (fixed in rc2):** see D6. The single rc2 commit contains none of it.
- **Character likenesses were committed**: 4 portraits, 8 site copies (4 of them later deleted), 3 casting references and 2 galleries embedding them. They are in the local history only, never pushed. They are now removed from the tree.
- **Account details (removed, Nov 28):** ElevenLabs balances, flow/node/generation ids and the production ledger were in docs and in the recording list. At Mr. Bennett's request they are now kept privately (`../speaking-lab-private/production/`) and removed from the tree; `tests/production-privacy.test.mjs` scans every file for them. They remain in the local history, which is never pushed.
- **Size:** films 21 MB; `site/` about 55 MB.

**3. Consequence for publishing.** Pushing local `dev` as-is would publish the likeness files through its history. So the release candidate is published as **one reviewed commit on top of the public `dev`**, whose content is exactly the reviewed tree with no likeness files anywhere in what is pushed (§4). The full local history stays local until G8 is approved, or until the history is rewritten with your approval.

## 4. The release candidate `preview-u1-rc2`

**The commit:**
- Content: one commit, `rc/preview-u1-rc2`, whose parent is public `dev` (`df4b21c`) and whose files are identical to the local `dev` tree at the time of tagging. The annotated tag `preview-u1-rc2` points at it. (`preview-u1-rc1` is superseded and will never be pushed.)

**Verified on that exact tree:**
- unit tests;
- the clean-archive package check;
- preview preparation plus the pre-publication check;
- the full browser regression;
- the history scan of the single commit, including the production-accounting scan (every provider id and account figure from the private records).

**Contents:**
- Unit 1 complete: Guided Learning, Today's Lesson, SkillScore, the Unit Review, conversations (openings and closings, transcript first, name badges), Take It With You, read-along (works once audio exists), Extended Learning, artwork through C10.11.
- Narration plays only after A1, when approved clips are staged.
- Conversation audio after A5.

**When approvals arrive:** each approval that changes content (staged narration, approved likenesses, recorded tracks) leads to a new candidate, `preview-u1-rc3` and so on, made and verified the same way. The preview always shows one named, reviewed build.

## 5. Publishing steps (each needs your explicit approval)

- **P1. Publish the candidate to `speaking-lab`:** push the branch `rc/preview-u1-rc2` and the tag `preview-u1-rc2`. This exposes only that reviewed tree; local `dev` is not pushed. The tag is not deployed to the student site, because production deploys `main` only.
- **P2. Update the preview workflow:** replace `.github/workflows/preview.yml` in `speaking-lab-preview` with `docs/preview/preview.yml`. Because the new file has no push trigger, committing it does not publish.
- **P3. Publish the preview:** in `speaking-lab-preview` → Actions → "Publish development preview (pinned release)" → Run workflow → type `preview-u1-rc2`. The workflow tests, prepares, checks and publishes. Then a smoke test of the online address: build banner, `slpreview:` storage, the Unit 1 days, the Canvas safeguard, no 404s or page errors.
- **P4. Later candidates:** repeat P1 and P3 with the new tag.

**Who pushes:** this session has read-only git. You can push yourself by uploading the archive's files, or attach push access for the session. Either way, only after your approval.

## 6. Isolation and limits (unchanged, stated plainly)

- **Progress:** preview progress is kept under `slpreview:`, separate from student progress. The preview shares the `stevenbennett-hub.github.io` address with production, so code on either site could technically read the other's keys. No personal data is stored.
- **Public, not private:**
  - The preview is public; `noindex` only asks search engines not to list it.
  - Teacher and college codes are deterrents only.
  - Practice answer keys (the SkillScore banks and the Unit Review practice quiz) are public by design.
- **No real graded Canvas work can be opened from the preview:** the site has no Canvas links today, and the safeguard stops any that appear.

## 7. Promoting an approved build to production (later)

1. Mr. Bennett approves items in the data (status and both reviews, narration `reviewed`, conversations `approved`).
2. A candidate tag is frozen.
3. That exact commit goes to `main` (merge approval). The production workflow runs the tests and the production filter, which removes every unapproved draft, then deploys.
4. Tag `vX-YYYY-MM-DD` and run the smoke test. Roll back by revert or the last good tag (`CLAUDE.md`).
