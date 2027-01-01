# Phase 96 · Evidence that can reverse a forecast

This is a development study. We know the earlier outcomes and inspected the first listed changes, including the five false alarms and the one deployment on which the prior and context disagreed. The language hypothesis is informed by that inspection. Freeze the rule before fitting, then lock the forecasts before scoring. Use no evaluation label in the fit, no proposal-specific exceptions and no tuning after scoring.

## Decision and evidence

Keep the first 05:00 UTC decision at least 48 hours after filing for versions still unseen on the 47 tracked subnet keys. Predict arrival by the end of the 21st noon-to-noon window. Keep every filing forecast and all other days. Use Phase 93 conditional timing on the decision day. Use the final Phase 94 estimate as the starting point because the Phase 95 correction lost to its own blend in both development groups. Retain all earlier forecasts for comparison.

Use the original Phase 87 release-note extract. A named, non-base variant must have a listed change and at least two alphabetic words in the first description after the component list. Classify an opening "enable", "activate" or "turn on" as activation, ignoring case. Other readable descriptions form a separate group. Blank, unavailable, ambiguous or explicitly negated activation wording has no vote. Only use the first extracted description. A change title is a fallible signal. It cannot certify intent, source behavior or availability of a deployment target.

Use the 52 delayed releases from the original training cohort. Exclude base versions, unreadable extracts, incomplete source or predecessor evidence and any explicit target request. Within each text group count distinct normalized release labels, assigning each label its mean deployment rate rounded down in basis points. Label repetitions within a group share one unit of weight. Pool repairs and other named variants. Keep the label grouping, training IDs and exclusions public. Check that all training horizons closed strictly before the first evaluation filing.

## Reversal and calibration

Require the same evidence quality at inference, at least one close context example and at least three training labels in the corresponding text group. Keep Phase 94 for every other case. With n labels, sum S of their individual rates and starting probability p, compute floor((2p + S)/(2+n)). Recompute after dropping each label. Reverse only if the whole range including the full estimate lies on the opposite side of 5000 from p. A tie predicts deployment. Never infer a negative from missing text alone.

For accepted reversals apply a single monotone map floor((3q + 5000)/4) to the revised probability q. This fixed shrinkage toward even odds protects against small groups. It must preserve the decision and introduce no rank inversion among revised cases. Measure inversions against unchanged forecasts separately. Retain both unadjusted and adjusted forecasts. Report the effect of pooling repairs, removing the text distinction and running the same procedure chronologically where earlier Phase 95 folds are available. These are diagnostics only.

## Tests and prospective comparison

Report September and October–December separately. Include all releases. Require both delay outcome classes, complete daily coverage, fewer false starts than Phase 94 and Phase 95, no additional missed starts, lower delay Brier loss than Phase 93, both Phase 94 estimates, the Phase 95 blend and Phase 95 final, no worse five-bin calibration gap than either final predecessor, no increase in all-day, active or inactive daily loss vs. final Phase 94, and no new inversions after calibration across all delay cases. Report the effect of calibration vs. the unadjusted revision. Report single-release omissions, all changed decisions and the five previously identified errors. No passing score confers promotion.

Use the same first 20 eligible distinct releases beginning January 2, 2027 at 05:00 UTC. Bind each optional table to the issue-time filing and Phase 95 publication before first origin and first arrival. Keep earlier publication independent when Phase 96 is absent. No substitutions or backfills. Require complete evidence and 420 mature daily windows. Independent replication and human review remain required. No change to the 90-day trial, frozen decoder, voting or execution authority.
