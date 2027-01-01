# Phase 107 · A deployment clock and correlated switches

January 1, 2027. Earlier phases exposed the evaluation outcomes, including #144468 and #144832. We also inspected delay and switch patterns before specifying this test. All historical results are exploratory. Publish this plan before fitting and freeze the predictions before scoring.

## Distribution

Use the same 52 earlier histories and the same 23 delayed evaluation subjects. Phase 105 provides the latest scheduled day-21 probability and the original next-day comparison. Phase 106 provides the origin, observations, trigger threshold and stopping rule. Preserve their original records. At each observation in the first 12 hours, condition the timing distribution on still waiting at the observation second.

Place a uniform kernel extending one hour on each side of each successful training arrival rounded down to seconds. Give it triple weight for a matching Phase 98 description category and double weight in the most recent half of the training sequence. Add one uniform observation across the whole origin-to-deadline interval. Normalize the remaining area from the current time through the deadline. Multiply the resulting conditional cumulative probability by the current day-21 estimate and round down to basis points. Leave the residual probability on no deployment. These fixed weights are hypotheses. No filing or registry event after the observation enters the forecast.

## Switch groups

From the original 12-hour paths of training base releases, collect positive consecutive switch gaps in whole seconds. Find the largest ratio of adjacent sorted gaps leaving at least ten intervals on each side, breaking ties at the first split. Use the integer part of the geometric mean as the group boundary. Merge gaps at or below it. If there is no supported split, group only simultaneous observations. Preserve Phase 106's distinct-subnet trigger, but divide odds by two once per group up to four instead of once per subnet. Temporal proximity alone cannot establish common control.

## Tests

Compare next-24-hour squared probability error at the original zero and six-hour checks still waiting. Within release average over checks, then average over releases. Measure timing quality with the mean of the 48 hourly Brier scores over the next two days at those same checks. Compare with a piecewise linear curve through the scheduled 24-hour and deadline estimates and a stronger control that uses the learned shape within each interval while preserving those two estimates. Include an unweighted kernel control. Evaluate day-21 exposure separately on the exact Phase 106 waiting intervals against its original event rule. Report each changed call at 50%, split periods, single-family omissions, switch delay and the result excluding #144468.

Require strictly lower overall next-day loss than the scheduled forecast, lower 48-hour loss than both scheduled controls, and no higher next-day loss in either period or after leaving out each connected family. Require both outcomes in each period, no new next-day errors at 50%, no worse deadline exposure loss and no increase in false-alarm or miss time for any subject versus Phase 106. Any failure rules out promotion. Keep controls and adverse results visible.

## Operations

Check arithmetic in Lean, independently replay from the archive, and compare the query-only Training Lab with local predictions. Add a separate read-only estimate to the existing twice-hourly monitor. The first 20 eligible releases beginning January 2 at 05:00 UTC must have timely policy commitments and all 420 original windows for final scoring. Preserve the 90-day trial, voting permissions, earlier forecasts and cohort. No backfill or automatic promotion.
