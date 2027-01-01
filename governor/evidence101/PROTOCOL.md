# Phase 101 · Verifying release forecasts

January 1, 2027. Historical development replay, then a separate read-only comparison. These releases and their outcomes have already been studied. Freeze the forecast rule before grading it. No promotion, votes, execution or changes to earlier forecasts.

## Evidence at each check

Use the [Phase 100](../bounded100/PROTOCOL.md) delayed origins, 47 tracked subnet records and six checks. At the initial origin T, freeze the eligible peers from Phase 98. Classify them by revision identifiers as parent, child or sibling. At a check, only a transition strictly before that check may be seen. Retrieve at most five earlier cases from the 52-release training archive in the same release category, still waiting at the same elapsed time, with deadline strictly before T. Exclude any sharing a nonempty version or base identifier with this filing. Order by identical excerpt first, then matching role, then most recent origin and greatest ID. Use the majority deployment sign with at least two matches, otherwise zero. Freeze this archive for the prospective cohort.

Use five signed inputs. They are a constant, parent present minus child present, related release seen (+1), waiting (-1) or absent (0), retrieved sign and a positive flag when the filing mentions flags, enabling, disabling or experiments per the Phase 87 parser. Preserve the absence of a related release as distinct from a waiting one. Require identifiers and a complete evidence path. Withhold a record on a failed check.

## Training and bounds

Use the 129 chronological Phase 99 lessons from 42 earlier releases. Only checks after T where the four deadline estimates span 50% (low below 5000 and high at least 5000 basis points) can change. Train with their equal-weight deadline estimate and observed outcome. Include each eligible check once. Fit the signed linear correction over all 243 ternary vectors. One unit is 490 basis points. Clip the correction to ±490 and clip its result to the expert range and at least the next-day estimate. At inference use the registered Phase 100 pair as anchor, widening the expert range to include that anchor if needed. Keep the next-day probability fixed.

For each lesson, a challenger can erase any one nonconstant input or leave all intact. Minimize the sum of clean and worst-case squared errors. Break ties by smaller total absolute weight and then ascending lexicographic order. Fit a clean-only ternary control and a signed four-bit control using weights -7 through 7 at 70 basis points per unit with the same robust objective. Compare all three. Prove the projection, order, step and worst-case reward properties in Lean. The Phase 100 cumulative budget remains specific to that policy.

Separately, convert the frozen Gen 2 decoder matrix blocks to scaled ternary weights by retaining magnitudes above 0.7 times the block mean absolute value and scaling by the mean retained magnitude. Preserve normalization. Compare raw yes/no scores, Brier loss, threshold errors and storage across all 25 filings with the original 4-bit decoder. Report actual storage and distinguish a packed representation from expanded inference. Do not use this conversion in the comparison.

## Verification and review

Train the ternary correction on installation in a new isolated SSGI Lab. Certify a manifest of individual historical records including evidence commitments, policy, inputs and recomputed outputs. Check the certified state and module with the ICP SDK. Independently reproduce inference and scoring in Python. Exercise mismatched evidence, batch reordering, cutoff ties and unavailable records. Replay the frozen decoder in native C++ and local WebAssembly. These checks do not prove source completeness, future accuracy or agreement across all hardware.

Report release-average deadline Brier loss with equal release weight, next-day invariance, 12-hour false alarms and misses, initial invariance and each time group separately. Require no increase in either error count or deadline loss versus Phase 100 and equal weights in either group, both outcome classes, complete records and strictly better overall deadline loss than both references for further review. Report family sensitivity by dropping each connected group of shared version or base identifiers from evaluation. No model selection after scoring.

## Prospective comparison

Use the same first 20 distinct eligible filings from January 2, 2027 at 05:00 UTC. Before the first origin and first arrival, bind the filing, Phase 100 paths, frozen memory, model and certified Lab to the published rule. No retroactive attachment or replacement. Compute each realized record by replay after the cohort closes. Require 20 on-time witnesses, 420 mature original daily windows and full source coverage. Evaluate the same criteria on the combined eligible group. A policy commitment precedes future data. Individual historical certificates do not cover future outcomes. Preserve the trial, existing ledger and voting permissions.
