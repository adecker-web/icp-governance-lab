# Phase 91 · When should the governor trust a specialist?

Keep the Phase 90 experts, Gen 2 decoder, three-generation test, existing forecasts, observer and all permissions fixed. No voting or automatic promotion. The two historical evaluation panels are familiar. Only future public forecasts can provide prospective evidence.

## Learn on earlier periods

Use the same 62 earlier releases and the same 21 daily origins, registry transitions, cutoffs and targets as Phase 90. Refit the four timing methods for each month of January through June 2026 and a final July–August block. Include a release in a refit only if its full horizon closed strictly before the block began. Evaluate every filing in the block once. Allow earlier evaluation releases to enter a later refit after their outcomes close. Use only a refitted family adoption rate in the seven replays to avoid leaking later decoder or calibration information. Keep the four original calibrated forecasts at evaluation and deployment time.

Choose the single expert with lowest total squared error over all out-of-time predictions as the fallback. Estimate a specialist separately for each of the five Phase 90 states, split by low or high disagreement. High means at least ten percentage points between the highest and lowest expert forecasts. For each group, minimize pooled squared error over the four individual experts. Break ties in Phase 89, age, depth, pace order. The proposed change is a 50/50 blend of the local winner and global fallback, rounded down to a basis point.

Use the blend only when the local winner differs, at least eight distinct releases and four periods contribute, at least three distinct releases contribute positive targets and three contribute negatives, the blend wins in a strict majority of occupied periods, and removing any single occupied period still leaves lower total squared loss than the fallback. Keep the two experts fixed for that sensitivity check. Otherwise use the fallback. Report the minimum and maximum remaining paired advantage. Those are sensitivity ranges, not confidence intervals. Report the local policy without safeguards as a control.

## Freeze and evaluate

Freeze the router, training evidence and 525 historical forecasts on main before scoring. Grade the six September releases and nineteen October–December releases separately. Use mean daily Brier loss as primary, five-bin absolute calibration error as diagnostic, and report paired release wins and leave-one-release-out sensitivity. Require strict improvement over Phase 90 adaptive, the Phase 89 statistical model and each of the four frozen individual experts in each group. Require no worse loss on releases that deployed than Phase 88 frozen and on releases with no deployment than Phase 90 adaptive. Report any failure. Never refit to either panel.

## Same-cohort forward test

Apply the public locked rule to all 27 conditional paths per day on the same first 20 eligible distinct releases from January 2, 2027 at 05:00 UTC. Bind Phase 91 to each original Phase 90 table in a separate read-only comparison. Preserve the earlier payloads and scoring. Verify the public receipt before the first daily origin and first arrival. Reject altered or late evidence, withhold comparison for missing releases or immature horizons, and never replace a release. Require 420 mature daily forecasts and both activity subgroups for the same checks. Even a passing result would require independent replication and review.
