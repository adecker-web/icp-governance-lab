# Phase 94 · Resolving delayed releases with context

The earlier replays have known outcomes. In Phase 93, 12 of 17 delayed versions in the larger group shared adoption inputs with a version that had the opposite outcome. Freeze this protocol before fitting and the predictions before grading. We examined existing training counts and sample file availability. The historical panels are for development. Leave Gen 2, earlier forecasts, the original comparison, observer and voting authority unchanged.

## Single intervention

Keep the same 47 registry keys, one 05:00 UTC decision per release still unseen at its first forecast at least 48 hours after filing, and adoption through the end of day 21. The candidate estimates adoption at that check and multiplies by Phase 93's conditional probability for the corresponding noon-to-noon UTC window. All filing forecasts and all other daily forecasts are unchanged. A deferral keeps both original probabilities. Never discard deferred releases when calculating the primary scores.

## Evidence available before the decision

* Bind the listed revision and base to the filing. Compare the exact contents of the replica entry point, message routing, execution environment and replicated state library in the DFINITY IC repository. Compare Cargo.lock package names, versions and sources. Keep the file fingerprints and counts. These are selected paths. Retrieval today cannot prove the time at which a repository first exposed those files.
* Use Phase 89 family and whether at least five commits were listed. Use the Phase 92 competition category, plus a relationship indicator for nearby filings from 24 hours before the target through the cutoff. A shared base, parent or child counts as related. A child or a related competitor with a tracked request or arrival takes precedence in this indicator. This is observable competition, not an assertion about operators' preferences.
* Look for a prior version under the same normalized label filed within 56 days. Distinguish an observed tracked arrival, closed examples without an arrival and no resolved evidence. Ignore unresolved releases for this input.
* Count tracked subnets running the named predecessor just before the cutoff. Distinguish zero, 1–23, 24–47 and unknown. Check explicit deployment requests for this revision against membership and revision on the named subnets. Distinguish no request, only outside the panel, all targets on the tracked predecessor with members and unresolved or conflicting evidence. Never infer a required subnet, compatibility or operator approval from absence. Use only filings and registry writes strictly earlier than the decision. Never use later votes or outcomes as features.

## Estimator and uncertainty

Fit on the same 52 earlier qualifying releases, one example per version. Distance adds two for a different family, up to two for differing sampled Rust files (two if unknown), one each for dependency state and commit breadth, one for the Phase 92 competition category and two each for different relationship, label history, predecessor footprint and request evidence. Weight by the square of ten minus distance floored at zero. Triple weights in the later Phase 93 training period. Add the Phase 93 prior with weight 200. Use integer basis points and floor division.

Compute the range of adoption estimates after omitting each training release in turn, including the full estimate. This measures sensitivity only. Defer to Phase 93 for an absent base, incomplete source comparison, unknown footprint, conflicting or unverified explicit targets, fewer than five examples within distance four, a range crossing 50% or a range wider than 20 percentage points. Report reasons, support, raw and fallback results. Preserve a missing evidence checklist even when a prediction is made.

## Tests

Score the six September and 19 October–December releases separately. Compare delay Brier loss against Phase 89 restart, Phase 92 and Phase 93. Require strictly lower loss than each, fewer inactive releases at or above 50% than Phase 93, at least half the eligible checks handled without deferral, lower all-day loss than Phase 93 and no increase against Phase 93 for either daily activity subgroup. Require both outcome classes among delayed versions and complete coverage. Report leave-one-release-out sensitivity, how many mixed-outcome inputs remain and the number of active versions below 50%. No model changes after evaluation and no automatic promotion.

Use the same first 20 eligible distinct releases beginning January 2, 2027 at 05:00 UTC. Publish a separate conditional table linked to the Phase 93 record before first origin and first arrival, with source fingerprints. Reproduce table contents, verify filing and registry coverage, recheck source samples and score all 420 mature days. An unavailable sample is recorded as missing. A missing record cannot be backfilled. Preserve earlier publication and scores if Phase 94 is missing. Require the same tests and independent replication.
