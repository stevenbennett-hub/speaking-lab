# Narration inventory (generated)

`narration-inventory.csv` lists every recordable narration item for the concept lessons now in `site/data/learn/`: id, language, file path, the current script revision, state and the exact script. It is generated, never edited by hand:

```
node tests/tools/learn-validate.mjs --scripts > docs/learn/narration/narration-inventory.csv
```

- **Regenerated:** Nov 25, 2026, after C2.1 and C2.2 were integrated (L6): **240 scripts (120 English, 120 Spanish)** for the six site lessons and the five objective-check days. Every state is `not listed`: no recordings exist and none have been generated.
- **Matches ChatGPT's scripts:** all 34 C2.1 rows and all 88 C2.2 rows are identical to ChatGPT's files.
- **Correction:** the C1.2 version of this file (132 rows), and ChatGPT's C2.2 snapshot made with the same tool, had 50 wrong rows. Run without file names, the tool also read the placeholder examples in `docs/learn/examples/`; one shares its id with the real `u6-understanding-persuasion` lesson and replaced it (26 rows of placeholder text), and 24 rows belonged to the `u6-schema-features` example. The tool now reads only `site/data/learn/` unless files are named, and a test compares this file with the tool's output. No recording was ever made from the wrong rows.
- **Authoritative (L6.1):** this file is the only narration inventory for lessons; its one companion, `narration-daily-inventory.csv` (C10.2: objectives, success criteria, journal prompts and sentence starters, Stand & Share and step descriptions, from `learn-validate.mjs --scripts --daily`), is generated and tested the same way. Earlier snapshots (the C1.2 file before the fix, and the CSVs inside curriculum packages) are retired and never committed. Every future package is checked with the corrected tool, after integration.
- **Reviewing scripts and choosing voices:** `REVIEW_WORKFLOW.md` (no generation authorized).
- **Recording** (L7) waits for Mr. Bennett's approval of scripts, voices and cost. Spanish is recorded only after its text is reviewed. A recording made from an older revision is stale and never plays.
