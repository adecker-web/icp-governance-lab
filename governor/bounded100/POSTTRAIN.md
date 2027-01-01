# Phase 100 supplement · Is filtering for disagreement useful?

This is a design experiment with known outcomes. The main study and its timing diagnostic have already been inspected. Publishing this plan before training fixes the comparisons. Nothing in this supplement changes the Lab, the forecast ledger, the 90-day trial or review criteria.

## Question

Do objectively scored rewards, training only where experts disagree and supplying a compact description of the evidence improve the existing four-expert probability estimates? The test covers the forecast selector. It does not train a language model. A registry arrival verifies a realized outcome. It cannot establish a unique correct probability or establish which governance action is best.

## Fixed experiment

- Reconstruct the same 129 time-ordered training checks on 42 earlier releases. Check release IDs, arrival times, related versions and both outcome labels against the earlier registry replay. Only forecasts from earlier closed observations can be training examples. Keep all historical evaluation releases out of fitting.
- Fit two four-action softmax policies, one per target, from zero initial logits. Compare an intercept alone against an intercept with three one-hot fields for elapsed checkpoint, release type and related-version status (absent, waiting, arrived). These are deterministic summaries. No identifiers or later events are inputs.
- For each, use all checks or retain only those where the four experts split at the 50% decision boundary. Use the negative squared probability error as reward. Weight each check by the reciprocal of its release's original number of checks. Normalize the retained weights to sum to one. Take 128 full-batch steps of size one, with gradient penalty 0.01 times each parameter. Calculate all four rewards and the exact gradient of expected reward, centered at the current policy mean. No sampling or model-generated labels are needed.
- Use the resulting weighted probability, truncated to basis points with a small numerical tolerance. Project crossed probabilities to the rounded midpoint. Also compare a contextual policy trained on binary accuracy using only split checks. Verify that the exact first deadline forecast is preserved.
- Compare all variants, equal weighting and the frozen Phase 100 policy on the same 94 checks across 23 releases. Report release-weighted Brier errors for both targets, September and October–December separately and combined. Report all false alarms and misses at 12 hours among the 14 releases still waiting. Do not count the nine prior arrivals as successful predictions at 12 hours.
- A candidate merits further research only if it matches or beats both references on both probability questions in each period and has zero 12-hour false alarms and zero 12-hour misses. Otherwise report the failure. There is no promotion path from this experiment.

## Research context

[Minimalist rejection sampling](https://arxiv.org/abs/2504.11343) motivates filtering cases where all responses would get the same binary reward. [GRPO](https://arxiv.org/abs/2402.03300) motivates within-group comparison. [RLAD](https://arxiv.org/abs/2510.02263) motivates reusable reasoning cues. Our small full-information policy experiment tests adaptations of these ideas. It does not replicate those algorithms or their benchmark results.
