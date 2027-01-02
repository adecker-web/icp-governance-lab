# Phase 109 · When should a forecast get a second look?

January 1, 2027. Design before fitting Phase 109. We know all earlier results on the 23 historical subjects, including the five remaining Phase 108 false alarms and the fragile dependence of an exploratory review rule on #144021. The 52 older histories and their descriptive fields have also been inspected. Historical scores are development results. The next 20 releases are the prospective comparison.

## Verified memory and local specialists

Only the same 52 old releases enter the Lab memory. Keep positive and negative outcomes. A training example becomes eligible strictly after its entire day-21 deadline, never at arrival. For an elapsed time t below 12 hours, retain histories still waiting at t. Predict first tracked deployment before hour 24 at t below six hours and before hour 30 otherwise. A label at the target boundary is late. Exact elapsed seconds are used at event checks. Compare within the same release description category.

Train separate specialist teams at hour zero and hour six. A generalist uses all available examples of this category. Four specialists use five nearest ones including ties by relative difference in component count, commit count, the frozen language model's absolute score gap, or the sum of four relative keyword count differences divided by four. Scale differences to basis points and round down. Each local probability is (arrivals + 1) / (examples + 2), rounded down. With fewer than four examples each specialist reports its counts but cannot vote for review.

Use only histories with deadlines before the 35th origin to rank the four parents, testing each against strictly earlier closed examples and requiring five eligible neighbors. Rank by total squared error then fixed feature order. Cross the top three in all pairs by adding their two distances. Test all seven specialists against the generalist on the last 18 histories, always using only histories already closed at the current origin. Keep the best two distinct specialist rules by total squared error, ties by fixed feature order, only if each beats the generalist even after subtracting its largest single gain. Require at least four validation checks. Prune the others. The generalist always stays. Refit from scratch after removing any one training release as a separate sensitivity test, preserving the calendar split.

## Review and forecasts

The decision is whether to review the Phase 108 call at 50%. A specialist signals if at least a quarter of its neighbors would contradict the call even after removal of one contradictory observation from that fixed neighborhood. Require at least four observations and a strict majority of active votes, including the generalist. This is a count test, not a probability guarantee. Missing components, no known fleet revision or fewer than four comparable cases trigger an evidence request with no forecast adjustment. Always retain and score every Phase 108 forecast. Never feed a review request back as a label.

For a majority warning with enough evidence, evaluate a read-only alternative, three parts Phase 108 and one part the mean of the active local probabilities, rounding down at each division. Keep the Phase 106 day-21 ceiling and the existing Phase 108 rollout floor. All other cases copy Phase 108. Earlier forecasts stay unchanged.

## Scoring and verification

At the two scheduled anchors, measure errors flagged, correct calls flagged, residual errors, coverage, and optimistic cost with review priced at one quarter of an error and perfect correction. Repeat at 10% and 50% cost. Compare no review, the Phase 108 post-score similar-error rule where available, and probability within ten points of 50%. Show the alternative forecast's Brier loss, false alarms and misses against Phase 108 with equal release weights. Event-only updates do not add votes to the score.

Require lower cost than no review at 25%, at most one quarter of checks referred, at least half the errors found, lower cost under every one-release training omission, and no higher cost when either connected evaluation family is omitted. The forecast must improve Brier loss with no new errors or misses and no increase in either historical period. No automatic promotion regardless of results.

Stress single-memory erasure, missing evidence, attribution changes, delayed arrivals and the effect of later data. Verify bounds and vote thresholds with Lean, cross-check a separate Python implementation, run the Motoko model under Wasm and check the isolated query-only Lab. Separately evaluate a local output layer trained on frozen decoder features. Keep that layer offline. Keep the original prospective ledger with immutable issuance, all 420 daily windows, the 90-day experiment and voting permissions unchanged.
