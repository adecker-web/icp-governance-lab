# Phase 95 · Learning when to trust release context

Freeze this protocol before fitting and the predictions before grading. The earlier panels have known outcomes. In Phase 94, seven deferrals came from sensitivity across 50% and one from sparse support. We examined those decisions and counted earlier data coverage. All estimates are advisory.

## Out-of-time training

For each of the 52 earlier delayed releases, refit the Phase 93 and raw Phase 94 delay estimators using only releases whose day-21 window closed strictly before this release's 05:00 UTC decision. Require at least eight earlier closed examples. Use the original 50/12 training-period indicator, earlier source fingerprints, filings and registry cutoffs. Preserve the Phase 93 delayed-start estimate and Phase 94 similarity rule exactly within each smaller training set. Record predictions, errors and training IDs. Exclude cases with missing or unresolved source, predecessor or explicit target evidence from the error library. Use no evaluation label or prospective outcome for fitting.

## Continuous weighting and calibration

Use integer basis points. Let p be the Phase 93 probability and c the raw contextual estimate. Compare each eligible past error with the current case by the absolute difference in c, the absolute difference in c minus p, 1500 for different families and 100 per difference in the count of close examples capped at 1000. Weight each case by the square of the positive part of 10000 minus this distance divided by 4000000, rounded down. Triple the result in the later training period.

Compute the contextual share as the prior model's weighted squared error divided by the two models' combined weighted squared error. Give each model a penalty equal to two weight-25 errors of 5000 basis points. Attenuate the context share first by n/(n+2), where n is the number of close Phase 94 examples, then by one minus the width of Phase 94's sensitivity range on a probability scale. Mix p and c with this share.

At the same share compute weighted signed residuals on the earlier examples, with four weight-25 observations of zero residual. Cap the absolute correction at 2000 basis points before applying the same two attenuation factors. Add the signed correction and clip to [0,10000]. Round down at each nonnegative division and restore the residual sign afterward. Report the uncorrected blend separately.

Missing source evidence, an unknown predecessor, or an explicit request with unverified or conflicting targets keeps the prior exactly. Zero close support or zero local weight does the same. A disagreement between estimates on opposite sides of 50%, a range crossing that threshold and thin but nonzero support are separate diagnostics. None alone forces a switch. The absence of a target request remains an evidence limitation.

## Comparison and decision

Use the same 48-hour check, 21 noon-to-noon forecasts and 47 tracked registry keys. Change only the delay forecast and the matching day using Phase 93 conditional timing. Retain the filing probabilities and every other daily value. Use Phase 93, raw Phase 94, final Phase 94 and the uncorrected blend as controls.

Grade the six September and 19 October–December releases separately. Require lower delay Brier loss than all four controls, no larger five-bin calibration gap than final Phase 94, fewer false starts at 50% than final Phase 94, no extra missed starts and no worse daily Brier loss overall or within either activity group than final Phase 94. Include every fallback. Show subgroup counts, coverage, leave-one-release-out sensitivity and outcomes for earlier deferrals. Both delay outcome classes and all windows are required. No tuning after evaluation.

Use the same first 20 eligible distinct releases beginning January 2, 2027 at 05:00 UTC. Bind each new table to the prior publication before first origin and first arrival. Preserve the original tests if Phase 95 is unavailable. No substitutions or backfills. Require the same checks on all 420 mature windows, independent replication and human review. No automatic promotion or voting.
