# Validation — November 28 baseline

- 45 unique closing IDs; all 45 opening IDs exactly match the current registry (excluding Unit 1).
- Counts: {'2': 11, '3': 7, '4': 6, '5': 5, '6': 11, 'x': 5}.
- Every spoken turn has nonempty English and Spanish text; 4–6 turns per episode; every speaker belongs to the original opening cast.
- All opening reference card IDs exist in the corresponding lesson JSON. Exact `learn` objectives and lesson versions copied from the source.
- All planned day keys and Extended order copied from the registry. Extended items remain unscheduled.
- 45 optional bilingual transfer prompts present; all audio fields empty; all reviews draft.
- Word-count range: English 57–76; Spanish 52–76. Spoken character counts (excluding labels, separators and provider overhead): English 16,157; Spanish 17,052. Not a credit quote or duration measurement.
- The gallery is self-contained, uses existing portrait bytes, and has 45 rendered episode entries. No recordings, student data, or production integration.

Opening transcript fingerprint method: SHA-256 of `json.dumps(transcript[language], ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()`.

Human Spanish review, lesson-pacing review, actual listening evaluation and browser/accessibility tests remain outstanding. Structural checks do not constitute sign-off or full source-text instructional review.
