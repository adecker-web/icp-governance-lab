# Phase 108 · Adaptive deployment forecasts

January 1, 2027. Design before fitting. The 23 evaluation releases, the seven-neighbor experiment and all its errors were already known. We inspected the three changed calls, the historical durations, and registry state before designing the rule. All retrospective comparisons are development tests.

## Candidate generation and verification

Use the same 52 training histories. Keep Phase 106's day-21 estimate at each scheduled or event check. Forecast arrival by the end of the next 24 hours from the latest scheduled check, conditioning on still waiting now. Preserve all prior records. Only the start and six-hour observations count toward the primary score.

Generate four local timing estimates. Use 7, 6 and 8 neighbors with total variation distance and 7 with one-dimensional Wasserstein distance. Each adds the absolute difference in component counts divided by their maximum or one. Reuse the sorted Phase 107 occupancy counts for distance only. Missing registry slots form a separate bin and never establish an active revision. For transport, sort the 47 values of group size divided by 47, one per slot, then average absolute paired differences. Keep all boundary ties and reuse the Phase 107 timing kernels, category and recency weights. Omit filing age. Preserve the scheduled probability, capped by the deadline, if component evidence or the entire fleet is absent.

Train two sets of weights, one at each scheduled check. Use only historical arrivals before the deadline to learn conditional timing. For each such example still pending at the check, admit only earlier histories whose entire deadline passed before that example's origin. Require at least eight earlier arrivals. Refit recency on the available history. Estimate timing conditional on eventual deployment with probability 1 and score the next day in squared basis points. Assign each candidate weight one plus the number of rivals with strictly larger cumulative loss at that check. Round the weighted mean down. Keep exact ties equally weighted. These choices are fixed before scoring.

## Evidence constraint

For a specialized variant with an identifiable base proposal, look up earlier filings with the same normalized variant label based on the base proposal's predecessor. Require both those earlier variants and the predecessor itself to be installed on distinct tracked subnets at the origin. Use only older filings and registry changes strictly before the origin. If a variant and its predecessor coexist, the local timing model cannot lower the latest scheduled estimate. Cap that estimate by the Phase 106 deadline probability. A continuing rollout could make delay histories misleading. This hypothesis comes from #144830. Test every historical training example where it applies, including adverse cases. No route by proposal ID, timestamp, particular release name or outcome.

## Decisions and limits

Report each candidate, equal mixing, the learned mixture before and after the constraint, the Phase 105 schedule and Phase 107 timing. Separately compare the Phase 107 post-score seven-neighbor result without age. Require at least that exact relative reduction (about 10.15%) versus the schedule, zero new errors at 50%, fewer false alarms, no additional misses, no higher loss in either period or either remaining connected family, no loss regression after dropping any one release, and unchanged Phase 106 deadline probabilities. Show adverse checks. Count releases equally and average within a release. The constraint needs independent evidence on later cases. Never promote automatically.

Verify exact bounds in Lean, recompute with independent code and test the query-only Lab. Freeze forecast records before scoring. Use the same 20 prospective releases with timely commitments and the original 420 windows. Keep missing extensions visible. Preserve the 90-day trial, earlier forecasts, and voting permissions. Separately test compact adapter arithmetic on Wasm. The language reviewer stays frozen.
