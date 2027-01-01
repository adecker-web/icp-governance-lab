# Phase 89 · Recognizing stalled rollouts

Keep the 90-day trial, all serving weights, the January 1–8 window and Phase 88 lock unchanged. No candidate can vote or promote itself. The existing six September and nineteen October–December release outcomes are known from Phase 88. They are historical regression panels. Only new timestamped forecasts can supply prospective evidence.

## Freeze before fitting

Use Phase 88's 47 tracked keys and definition of an arrival. Take the first filing per distinct version. Fit on the releases filed before July 1, 2026 whose entire 21-day horizon closed before July 19. Calibrate with releases filed on or after July 19 whose horizons closed before September 11, 2026. Keep the two Phase 88 test panels separate. Drop overlapping horizons at the split. Verify the prior filing and registry digests. Use no outcomes or votes as input.

Predict at filing whether a revision will arrive by the end of the 21st Phase 88 daily window. Compare the old frozen decoder procedure with a release-family model, a model using the Gen 2 next-token score and its time-calibrated version. Separate base, corrective and other variant releases using only the filing. Estimate arrival and conditional daily timing separately. Use only arrivals strictly before each 05:00 UTC origin. Score the same noon-to-noon windows as Phase 88.

A stall requires 48 hours without an arrival, measured since filing if none has occurred or from the last arrival otherwise. At the first eligible stall in each of those two states per release, predict an arrival within seven days of the origin and any arrival through the close of observation. Restrict both questions to origins with seven complete days left. If no arrival is observed by close, report inactivity through close. Never infer permanent abandonment. Compare with a pooled training rate for the matching question. Do not count daily repeats of a single stall as independent tests.

Report Brier loss (primary) and absolute calibration error in five fixed 20-point bins (diagnostic). Score inactive and deployed versions separately. Require the calibrated candidate to beat the Phase 88 frozen model on adoption and daily error in each historical panel, avoid worse daily error in either activity subgroup, beat the pooled restart baselines and show no worse adoption calibration. Missing evidence blocks advancement. Report any failing checks. Hold even a passing candidate for prospective testing and external replication.

## Forward publication

Use exactly the first 20 eligible distinct versions in the Phase 88 cohort beginning January 2, 2027 at 05:00 UTC. Prepare both models' conditional forecasts before the first origin. Verify external public timestamps and reject any forecasts published after the first arrival or at or after the first origin. Never replace missed versions or rewrite existing forecasts. Eligibility follows filing order, independent of whether the outcome is favorable. No automatic governance action or model promotion. Require complete evidence and independent review.
