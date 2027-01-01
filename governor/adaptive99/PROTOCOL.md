# Phase 99 · Adaptive rollout forecasts

The historical outcomes and Phase 98 errors are known. This is a development study. Publish the rule before fitting, freeze conditional forecasts before grading, then report all failures. The prospective study remains the same 20 releases. No record changes and no automatic promotion.

## Forecasts

Retain [Phase 98](../survival98/PROTOCOL.md) eligibility, versions, related releases, evidence boundaries, 21 daily origins, first check T, deadline H and observation schedule. Predict first arrival by H and within the next 24 hours while still waiting. Use only evidence strictly before a check. Preserve Phase 97's initial deadline estimate. Keep the separate any-transition task intact.

Use four estimates with the same starting probability.

1. Phase 98 pooled clock.
2. Phase 98 release-type clock.
3. Phase 98 competing model.
4. A new pooled model of actual first arrival times, in whole seconds. Spread each arrival uniformly over 90 minutes on either side, clipped at T and H. Add one uniform arrival over the full horizon for sparse intervals. Condition on still waiting. Forecast the original conditional 10th, 50th and 90th percentiles from this distribution. Keep the timing window separate from the probability blend.

## Learning from mistakes

Use only the 52 training releases from Phase 98. For each one, fit the four estimates on releases that closed strictly before its T. Require eight such cases. Use their common observed frequency as the starting probability. Record errors while waiting at 0, 6, 12, 24, 48 and 72 hours. Use one observation per release at each elapsed time. Later forecasts use the most recent elapsed-time bucket. For each estimate sum the two squared errors in basis points. Double a past observation's weight for each match in wording class, related-version eligibility and whether a related arrival is already visible.

Invert accumulated error with four prior observations at 0.25 loss per target. Use integer weights with numerator 10^12. Halve the release-type and competitive scores for labels absent from the training set. Suppress the duplicate competitive estimate when unlinked. Allocate 12.5% each to pooled timing and smoothed empirical timing. Divide the remaining 75% proportionally, rounding toward zero and assigning leftover units to the pooled clock. Apply the same weights to both questions. For an interior starting probability and an open horizon, bound the deadline probability to 1–9,999 basis points and next-day probability to 1 through the deadline estimate. Preserve an initial zero and return zero at H. This precision floor is a guard against empty bins, without a claim of calibrated tail risk.

## Checks

Report Brier scores averaged within each release first, then across releases. Compare the four individual estimates, their equal average and the adaptive model on the six scheduled checks and all remaining daily origins. Report false alarms and misses at T, zero and certain forecasts, timing accuracy and sensitivity to observed competition. For actual arrivals report coverage, mean width, median absolute error and the 80% interval score (width plus ten times the distance outside). Compare September and October–December separately. Also repeat earlier chronological tests using only closed history and with all examples of the target variant name excluded from every layer. Require at least eight training cases per prediction. Fix all choices before scoring.

Require complete records, both classes, identical initial deadline decisions and no artificial certainty for interior starting estimates. Require lower next-day error and no higher deadline error than each individual and the equal blend in both historical groups. Require at least 80% timing coverage per group, narrower intervals and no worse interval score than Phase 98. Require lower next-day loss than pooled timing and competition on unfamiliar variants. Never infer future coverage from replay.

## Prospective evidence

Bind conditional forecasts to each issued Phase 98 record, original filing and model before first origin and first arrival. Freeze the learner during this comparison. No training on comparison outcomes. Use the original first 20 eligible releases from January 2, 2027 at 05:00 UTC and require 420 mature windows, complete sources and on-time witnesses. Missing Phase 99 data cannot block prior forecasts. No substitutions or backfills. The 90-day trial, weekly forecasts, decoder, voting and execution permissions stay unchanged.
