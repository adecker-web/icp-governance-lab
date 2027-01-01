# Phase 88 | Selective learning for GuestOS releases

This is an advisory experiment. Keep the 90-day observer, the Gen 2 serving model and every prior forecast and deadline unchanged. No voting, replacement of a live model or use of NNS votes as truth.

## Questions and units

Use the first filing of each distinct GuestOS version, the 47 tracked subnet records and the Phase 87 registry snapshot. An arrival is a change from a known, different revision to this revision. Predict whether any arrival occurs after filing through the end of the 21st daily window. This covers the initial wait too. A release with no arrival is inactive **through this horizon**. Permanent abandonment and literal eventual adoption are unobservable here.

At the first 05:00 UTC strictly after filing and daily for 21 origins use only history strictly before the origin. Forecast an arrival in (12:00 UTC, 12:00 UTC next day]. Before the first arrival mix a conditional timing estimate with the remaining chance of adoption. After an arrival route to active (seen in the past 24 hours) or paused. Never route using the eventual label. Include quiet versions and quiet days. Score probabilities by mean squared error (Brier, lower is better), first once per version and separately across its 21 days.

## Frozen comparisons

- Use only the 24 fit and 14 feedback versions from Phase 87 for learning. Train a Gen 2 decoder update on the binary errors, with an unrestricted comparison and a constrained update. Compare with a smoothed historical rate by release kind, a frozen decoder and a calendar timing predictor. Keep the 20 calibration releases out of fitting and grading.
- The new historical comparison uses exactly the six September boundary filings omitted in Phase 87, 143904, 143907, 144021, 144028, 144117 and 144119. Lock predictions before scoring. Separately replay the 19 known final releases against both Phase 87 generations. No pooled claim, significance claim or tuning on either panel. Use a second implementation to reconstruct labels from raw registry writes. Public history may have been seen in earlier research.
- Reject an update for any failure to strictly beat the kind and frozen adoption baselines and calendar and frozen daily baselines on either panel, either Phase 87 generation on the 19-release daily replay, or for worse daily error on inactive releases than the corresponding calendar. Also reject any change to an existing Gen 2 governance action on the 190 archived checks. Missing evidence blocks advancement. No model may be promoted by this experiment.
- Freeze a separate prospective comparison for the first 20 distinct new versions filed on or after 2027-01-02 05:00 UTC. Issue from filing information and previous arrivals only. Require public pre-outcome records with timestamps, complete registry coverage and independent scoring. Missed predictions count against coverage and cannot be backfilled. Refreshing this panel must never rewrite the January 1–8 forecasts. Prospective validation is pending until all labels mature.

The existing development roadmap counts passed milestones. Completing an experiment or improving a retrospective score does not clear a validation milestone.
