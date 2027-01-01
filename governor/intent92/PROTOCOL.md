# Phase 92 · Can we tell a delayed rollout from an inactive release?

Use only evidence available before each Phase 91 forecast origin. The original trial, earlier forecasts, serving weights, registered comparisons and voting permissions stay fixed. Both historical evaluation panels have known outcomes. We inspected the 62 training releases for signal coverage before this registration. Freeze all new historical predictions before grading.

## Target and evidence

Retain the Phase 90 panel of 47 registry keys, 21 noon-to-noon targets and 05:00 UTC origins. For every origin without a prior arrival, estimate the daily probability of any arrival in the original window. Keep the Phase 91 probability exactly once a transition to the target was seen. At the first unseen origin at least 48 hours from filing, also estimate the probability of any arrival by the end of day 21. Score that question once per release against Phase 89's calibrated through-close restart estimate. An inactive release has no tracked arrival in this window. A change elsewhere or a later deployment is possible.

Use only filings and registry transitions strictly earlier than the origin. Distinguish no deployment request for the target, requests only outside the tracked set, and a request on a tracked subnet. Count a different revision filed from 24 hours before the target filing through the cutoff as a competing filing. Separate peers with a tracked deployment request or recorded arrival from those without either. Mark whether a prior version with the same normalized release label filed during the preceding 56 days has a tracked arrival before the cutoff. Require a complete filing range and registry history for prospective scoring. Do not input votes, decisions, future arrivals or retrospective activity groups.

## Frozen method

Train on the same 62 fully closed releases. Use days 0, 1, 2, 3, 4, 5–6 and 7–20 as daily age groups. Fit a separate 48-hour task. Use the pooled age rate with one success and one failure added. Smooth family toward that rate with four prior observations, then competing activity toward family with six, repeat status toward the competing activity estimate with six, and the target request category toward the preceding estimate with four. Each layer uses the counts for its full conditioning history. Use basis points and round down. Combine two parts of the resulting estimate with one part of the prior forecast. Compare with the same blend stopped at family and with each earlier model. Report conditional counts, diagnostics and cases where the signals were sparse.

## Evaluation

Score six September and 19 October–December releases separately. Use daily Brier loss and the first delayed-start loss as co-primary measures. Require lower daily loss than Phase 91, the age-and-family blend, Phase 89 statistical and the release-age expert. Require improvement on inactive releases over Phase 91, no increase on deployed releases versus Phase 91, and lower delay loss than both Phase 89 restart and the age-and-family control. Require the same tests on the original prospective cohort. Missing coverage or activity subgroups block advancement. Report leave-one-release-out sensitivity. A passing candidate still needs independent replication. No automatic promotion.

## Public comparison

Use exactly the same first 20 distinct eligible releases from January 2, 2027 at 05:00 UTC. Publish the conditional forecasts before the first origin and first arrival with a link to the existing Phase 91 record. Keep the earlier tests independent of this optional comparison. Verify timestamps, inputs, table contents and complete 420-day coverage before scoring. No late replacements or backfill.
