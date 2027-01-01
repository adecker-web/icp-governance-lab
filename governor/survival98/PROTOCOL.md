# Phase 98 · Time to first rollout

We have inspected the historical timestamps and previous outcomes. This is a development replay. Publish the rule before fitting, freeze conditional predictions before scoring, and leave all earlier predictions and decisions intact.

## Clocks and events

Keep the 47 tracked keys, first 05:00 UTC check at least 48 hours after filing (T) and end of the 21st noon-to-noon window (H). Include delayed releases with no earlier subject transition. Treat arrival as the first tracked registry transition into the version after filing. A version unseen through H counts as no arrival within this horizon. Make no inference about events beyond H.

At T freeze related first filings in the interval from one day before the subject to strictly before T. Include direct parents, children and siblings sharing an explicit nonempty predecessor. Exclude versions already observed before T. The first of those arrivals is the competing event. Allow both versions to roll out. Award exact simultaneous first arrivals to the subject. Evidence strictly before a check is observable. Score events at the check in the following interval. Include H at the final boundary.

## Forecasts

Use the 52 delayed training cases whose windows closed before the 25 evaluation filings. Time knots after T in hours are 0, 6, 12, 24, 36, 48, 72 and H. Within each interval use linear interpolation with a common fractional position for paired events in a training path. Retain the actual event order for first-cause incidence. Smooth each outcome stratum with one no-peer path (subject in final interval if active). For a linked model add one more path per outcome with the peer in the first interval. No outcome from an evaluation release may enter fitting.

Compare four models.

* Waiting alone uses the training rollout rate and pooled subject timing.
* The anchored clock uses the initial Phase 97 probability and identical pooled timing.
* Class timing uses the Phase 97 probability and two votes for a matching Phase 96 wording class, one otherwise.
* The competing model uses class timing for an unlinked version. For a linked version use only linked training cases with the same weighting rule, conditioning on whether a peer has appeared by the observation time.

Mix active and inactive paths using the starting probability. Update probability by conditioning the mixture on the subject still being unseen and the applicable peer state. Report arrival by H, first arrival within the next 24 hours capped at H, and incidence of subject first, peer first and neither by elapsed time. The incidence curves refer to the original forecast. Compute conditional 10th, 50th and 90th percentiles of subject arrival time at T. Report the effect of removing one training release at a time on updated probabilities. These intervals are forecasts and sensitivity ranges without guaranteed future coverage.

## Comparisons

Evaluate at T and after 6, 12, 24, 48 and 72 hours while the subject is unseen. Average squared probability errors within release first, then across releases. Score both probability questions, report the full 48-hour follow-up against Phase 97, first-cause error at 24 hours and H, and interval coverage, width and median absolute timing error among actual arrivals. Also report daily remaining-risk forecasts at each 05:00 UTC origin after T. The existing 525 any-transition daily forecasts remain a separate task. Compare September and October–December separately. Replay earlier cases chronologically with all prior examples of the test variant label withheld. In those folds use a common training-only rollout rate and require eight closed examples.

Require complete records, both outcome classes, no added initial false alarms or misses, lower next-day loss and no higher by-deadline loss versus each clock and the class model in both development groups, no worse follow-up than Phase 97, at least 80% coverage of observed arrival times per group and improved next-day loss on unfamiliar variants. Require a first-cause advantage over class timing on linked releases at both horizons before crediting competition. Report all failures. No automatic promotion.

## Future evidence

Use the same 20 eligible first filings starting January 2, 2027 at 05:00 UTC. Bind the conditional timing forecasts to the issued Phase 97 record and original filing before first forecast and first arrival. Require on-time witnesses, complete archives and all 420 mature daily windows. Missing Phase 98 records cannot block earlier publication. No substitutions or backfills. Preserve the 90-day trial, frozen decoder, independent weekly forecasts and voting and execution permissions.
