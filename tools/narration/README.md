# C10.1 — Speaking Lab local narration toolkit

> **Integrated in the repository by Claude (Nov 25, 2026).** Current plan, voices, models and budget: `docs/learn/narration/C10_1_NARRATION_PLAN.md`. Changes from the package: models v3/v4 added, deprecated Turbo v2.5 refused, rates checked against the published minimum, `language_code` only where supported, an allocations ledger (`authorize-allocation`) across months, HTTP status codes in the ledger, relative `--repo` fixed, the snapshot removed (plans always regenerate from the repository). Tests: `python3 -m unittest discover -s tests` (22 since C10.2). Paths below that mention `snapshot/` refer to the original package; use `--repo` instead.
>
> **C10.3 (Nov 26, 2026):** the only profile is `profiles/production-multilingual-v2.json` (Adam and Marto, the approved settings per narrator; the export refuses any other voice, model or settings named in `site/data/narration.json` `production`). Plan a whole unit with `--scope u1-all` … `u6-all` (lessons, goal checks and that unit's daily items; the shared step descriptions go with Unit 1) or `--scope daily-u1` …; every row belongs to exactly one unit plan or `extended`. The comparison pilot is cancelled.
>
> **C10.2 additions (Claude, Nov 25, 2026; pilot procedure in `docs/learn/narration/C10_2_NARRATION_PILOT.md`):**
> - `--scope pilot-probe` (one 14-character English clip) measures a model's real charge before a batch; `--scope daily` plans the daily-lesson narration (objectives, success criteria, journal prompts and sentence starters, Stand & Share, step descriptions) from the repository's `--daily` inventory. Unit and core scopes never include daily items.
> - `reconcile --work W --period 2026-11 --balance N` records the balance you read in the ElevenLabs account. If the account shows more use than the ledger estimated, `generate` refuses further requests until you re-plan with a higher rate (other use of the same account in that period also counts, which errs on the safe side).
> - `pilot-pack --plan P --work W --out DIR --label NAME` copies a plan's recordings, with readable names and a `pack.json`, for the private comparison page. It is for listening only: not an approval, never an export to the repository.

**Development candidate only. No paid API calls have been made.** This package is for Claude to inspect, adapt to the latest integrated repository and test locally before the instructor authorizes a recording batch. Do not add the toolkit, its private work directory, secrets, rejected audio or unreviewed recordings to the public site. The existing student audio player and curriculum approval rules remain authoritative.

## Contents and prerequisites

- `narrate.py`: Python standard-library CLI, with SQLite ledger and guarded ElevenLabs HTTP generation.
- `profile.example.json`: example model and settings; voice IDs deliberately empty, not approved choices. Rate is a planning input, not a quote from the provider.
- `snapshot/core-C67.csv`: offline planning snapshot from commit `9f38eb1` (1,748 scripts / 329,683 characters; 874 EN + 874 ES). Do not use as final production inventory after C8/C9 revisions.
- `tests/test_narrate.py`, `test-results.txt`: 12 offline tests, using local synthetic MP3 data and mocked API calls.
- `BUDGET_AND_PRODUCTION.md`, `CLAUDE_HANDOFF.md`: budget recommendations and integration boundaries.

Install Python 3.10+, Node (the repository's supported version), FFmpeg and ffprobe. Run `python -m unittest discover -s tests -v` (use `python3` where appropriate). The tests create a short synthetic tone, not narrated speech. Verify the actual current repository's schema, validator, audio manifest, API model availability and billing before using paid generation.

## 1. Offline planning (safe; no API key required)

From the toolkit folder, outside the repository:

```sh
python narrate.py plan --inventory snapshot/core-C67.csv --profile profile.example.json --scope core --out ./estimate-core
python narrate.py plan --inventory snapshot/core-C67.csv --profile profile.example.json --scope pilot --out ./estimate-pilot
```

Planning prints the item count, character count, conservative per-request rounded credit estimate and exact plan authorization digest, and writes `plan.json` and `script-review.csv`. The pilot selects six speech-anxiety script IDs in both languages (12 clips, 2,721 characters in the supplied snapshot). Other scopes: `u1` through `u6`, a specific lesson ID, `core`, and `extended` where the latest validator inventories `x-` items. `--language en`, `es`, or `both` selects language. No films are generated.

## 2. Prepare the actual production plan

Use the final C8/C9 local development build. Resolve curriculum and narration wording first. Run its existing tests, regenerate its authoritative inventory using `node tests/tools/learn-validate.mjs --scripts`, and compare IDs, revisions and counts. This toolkit does that regeneration itself for a repository-backed plan and again at generation/export. It stops if the inventory or plan changes.

Choose one English and one Latin American Spanish voice after reviewing previews. Copy the profile to `profile.local.json`, fill both voice IDs and confirm the exact model, voice settings and expected credits per character in the account. The supplied example defaults to Multilingual v2, MP3 44.1 kHz / 128 kbps, rate 1; it is not a quality or price determination. Flash v2.5 and Turbo v2.5 are also supported candidates; verify provider terms and actual charges. Compare a limited pilot across profiles only after authorizing the cost. Changing model or voice creates a new recording fingerprint and may incur additional charges.

```sh
python narrate.py plan --repo /path/to/speaking-lab --profile profile.local.json --scope pilot --out ./pilot-plan
```

Review exact scripts in both languages, including proper names, academic vocabulary, option letters, pronunciation, and consistency with the rendered text. Confirm the intended account balance and rate, and get explicit instructor approval of the exact plan and budget. Keep plans and work directories outside the repository. Set `ELEVENLABS_API_KEY` privately in your local environment (using a local secret manager or secure terminal input), never in a chat, command argument, source file, or website. Use only the required API permissions and an appropriate provider-side key credit limit if available.

## 3. Generate the approved pilot only

The following is a command template, not an authorization to execute. Replace `REVIEWED_DIGEST` and `APPROVED_CUMULATIVE_CAP` with values explicitly approved by the instructor. Do not run before approval. The exact plan digest printed during planning is required.

```sh
python narrate.py generate --repo /path/to/speaking-lab --plan ./pilot-plan/plan.json --work ./private-work --authorize-plan REVIEWED_DIGEST --max-estimated-credits APPROVED_CUMULATIVE_CAP --confirm-reviewed-scripts-and-billing
```

Requests are sequential; costs are conservatively reserved in SQLite before sending. Validated audio is stored by content/voice/model fingerprint, and unchanged finished recordings are skipped on resume in the **same** workspace. Existing repository recordings that do not match the local ledger stop generation for manual reconciliation. No automatic retry occurs after an ambiguous failure. `status --work ./private-work` prints the reserved estimate and attempt history. Stop on billing discrepancies, provider errors, unusual audio or missing files. The ledger is NOT the provider's authoritative credit balance. Do not create a second workspace to bypass it. Use one process and one operator at a time.

The budget flag is a **cumulative lifetime cap for this workspace**, not a per-command cap or monthly allowance. Preserve and back up the ledger/audio across months; reconcile actual provider charges and only increase the cumulative cap by the amount newly authorized, after confirming the new month's balance. There is no auto-renewal, scheduled run, subscription balance lookup, or automatic spending. See `BUDGET_AND_PRODUCTION.md`.

## 4. Listen and review

```sh
python narrate.py review --plan ./pilot-plan/plan.json --work ./private-work --out ./pilot-listening-review.csv
```

Listen to every pilot recording in both languages. In the review CSV, mark `approved=yes` and enter reviewer only for recordings individually accepted; add notes for issues. A technical MP3 check is not a listening review. For a rejected recording, use `authorize-rerecord --work ./private-work --attempt N --reason "..." --confirm-rejected-audio` only after authorizing the additional charge. Original audio is archived and its cost remains counted. For ambiguous requests, stop all production, reconcile provider billing, then use `authorize-retry --work ./private-work --attempt N --reason "..." --confirm-provider-reconciled` only when explicitly approved. Resume with the original plan if still current and within the approved cumulative cap. No recovery command automatically sends a request.

## 5. Export reviewed audio only

```sh
python narrate.py export --repo /path/to/speaking-lab --plan ./pilot-plan/plan.json --work ./private-work --review ./pilot-listening-review.csv --out ./reviewed-pilot-overlay
```

The export directory contains the approved MP3s at repository-relative paths, a narration manifest candidate, and a review audit. It never modifies the repository. Claude must merge against the latest manifest, check for intervening changes, validate revision matching, run production filtering, test local audio playback, and keep all curriculum and release gates intact. A recording review is not lesson approval. Never push, merge or deploy without separate authorization. Audio keys are not embedded in the site. If an existing recording must be replaced, reconcile it manually rather than overwriting it silently.

## 6. Scale after pilot approval

Lock the approved voice/model/settings, reuse the same private ledger, and create unit-by-unit plans in current repository order. Prioritize concept cards, then vocabulary, pronunciation and checks; keep bilingual coverage together. A core plan using the same voice/model profile will skip the matching pilot recordings already finished in the workspace. Re-plan after script changes, do not trust stale plan hashes. Generate only approved batches and audit actual charges against estimates. Keep daily objective/journal/Stand & Share narration and Extended Learning as separately estimated scopes if added. Finish the core library before film spending.

## Verification and limitations

12 offline tests pass. A dry run against the extracted C6/C7 build produced exactly 1,748 core items, 329,683 characters and 12 pilot items / 2,721 characters at the example 1-credit rate. MP3 validation uses ffprobe and full decoding with FFmpeg. No live API call, real voice audition, account billing verification, or browser playback was performed. The latest C8/C9 build has not been tested with this toolkit. The local ledger estimates credits; it cannot guarantee the final provider charge or enforce a provider-side cap. Manual listening, current repository validation, separate paid authorization, and the manual VoiceOver release check are required.
