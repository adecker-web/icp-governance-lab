# Phase 104 · Joint deployment forecasts

January 1, 2027. This is a development experiment. The two early false alarms, prior scores, training histories and the distribution of earlier rollouts were inspected when designing it. In particular the two parents had 3 and 38 tracked records on matching older variants. The older training data include a parent that deployed despite 4 matching records. The test on new releases is essential. Freeze the rule before fitting and freeze all historical forecasts before computing their scores.

## One distribution

Keep the Phase 103 subjects, evidence cutoffs and first deployment definition. For each still waiting at 0, 6, 12, 24, 48 or 72 hours, model exactly one of three outcomes.

- First tracked deployment from the check through just before 24 hours later
- First tracked deployment from that boundary through the original inclusive deadline
- No such deployment by the deadline

Use all 52 earlier completed training histories. For each check learn counts for the same description category and presence of an eligible relative at origin, excluding histories already deployed before that check. Each history contributes at most once to a cell. Mix those counts with eight prior observations distributed according to Phase 103 (next day, remaining deployment mass, no deployment). Keep the prior for empty cells. Use integer basis points, rounding both cumulative probabilities down, then subtract to obtain the middle mass.

## Earlier rollout evidence

A base release with a direct explicit activation variant may face a competing rollout path. At the delayed origin count the tracked records on its named predecessor (B) and on an earlier explicit activation of that predecessor with the same normalized GuestOS release label as the new child (A). Require the earlier filing to precede the parent by more than one day. Only use registry changes strictly before origin. Freeze the counts across checks. Absent or ambiguous evidence cannot establish displacement.

Multiply both cumulative forecasts by (B + 8) / (A + B + 8), rounding down, and allocate the remainder to no deployment. For all other subjects or A = 0 the multiplier is one. The two constants of eight are fixed regularization choices, not learned or calibrated sample sizes. This is a hypothesis about version continuity. It cannot establish causation or a protocol rule. Compare the full forecast with Phase 103, timing alone and the rollout multiplier alone. Do not select the winner after scoring.

## Evaluation and limits

Primary score is three-class Brier loss, the sum of the three squared probability errors. Also report binary deadline and next-day Brier losses. Average within each release and then equally across releases. Report first and 12-hour threshold errors at 50%, all changed calls at both horizons, and loss after removing each connected evaluation group. Stress the dependence on the two previously identified errors by removing both. Refit the new counts after each single history omission and test sensitivity to removing matching registry records.

For a historical pass require lower overall loss on all three scores against Phase 103, both deadline outcomes and no higher loss on any score in each period, and no new deadline miss or false alarm at the first or 12-hour check in either period. Require lower joint loss after each evaluation group omission. Report failures. No promotion regardless of results. Independently reproduce the forecasts, check arithmetic with Lean and compare with a query-only Motoko Lab.

Bind the fixed rule, training memory, Lab and Phase 103 record to the first 20 eligible filings starting January 2, 2027 at 05:00 UTC. Score only with all 20 timely witnesses and 420 original daily windows, as one period. No retroactive additions, substitutions or changes to earlier forecasts, the 90-day trial, voting permissions or execution.
