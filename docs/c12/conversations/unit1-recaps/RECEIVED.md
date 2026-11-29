# Unit 1 Beyond the Lesson handoff: received Nov 28, 2026

These files are ChatGPT's handoff exactly as delivered (`sha256sum -c SHA256SUMS.txt` passes for every file kept here).

**Not copied:** `portraits/` and `character-registry.json`. They are byte-identical to `docs/c12/characters/v0.3/` (checked on arrival), so the v0.3 copies remain the only source. The two `SHA256SUMS.txt` lines for them refer to those identical files.

**Source of truth:**
- The scripts come from `unit1-recaps-draft.json`. `tests/tools/conversations-build.mjs` adapts it into `site/data/learn/conversations/u1-recap-0N.json`, keeping the turns byte-for-byte; a test checks this.
- `CLAUDE_DEVELOPMENT_BRIEF.md` is the development direction for Beyond the Lesson, Before You Go, Your Voice Matters and Learning Insights.

**Update (Nov 28, D2):** `preview.html` (ChatGPT's offline gallery, which embeds the character portraits) is kept in the private likeness folder, not in this repository, until likeness approval (G8). Its `SHA256SUMS.txt` line still verifies the private copy (`docs/c12/characters/PRIVATE_LIKENESS_ASSETS.sha256`).
