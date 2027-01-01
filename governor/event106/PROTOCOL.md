# Phase 106 · Responding to competing deployments

January 1, 2027. Phase 105 already exposed the four switches on #144832 and the training archive. This is a targeted development test. Freeze the event rule and historical predictions before calculating its scores. Prospective evidence must come from the original first 20 eligible releases starting January 2 at 05:00 UTC.

## What changes between checks

Preserve all Phase 105 scheduled predictions. Watch the first 12 hours after the delayed origin while the subject is still absent. For a base release, identify its eligible direct variants using the Phase 98 origin, filing window and pre-origin registry exclusions. Flag a child count beyond the training maximum, with no probability change for novelty alone. Count distinct tracked subnets first switching to any of those revisions in this window. Count each subnet at most once, even across variants. A switch becomes usable at the first whole second strictly after its registry timestamp. Batch simultaneous evidence. Close at the exact first subject arrival or hour 12, whichever comes first. Never reopen.

Train on the same 52 earlier histories. Learn the largest such count observed while waiting among base releases with eligible variants that eventually deployed by the deadline. Require one more than this maximum and at least two distinct subnets. With no such training support, stay with the scheduled prediction. Compare a diagnostic that reacts to just one subnet.

At origin, hour six and each increase in breadth, take the latest scheduled deadline probability p in basis points. Below threshold hold p. Otherwise divide its odds once by 2 to the power of the distinct count capped at four, rounding the resulting basis points down. This fixed sensitivity is a hypothesis. Subnets need not be independent. Never compound the correction or change the timing of either scheduled forecast. The overlay forecasts the deadline only.

## Same-time evaluation

Score all delayed subjects with positive waiting time, including those without variants. Integrate squared probability error over each subject's waiting interval and then average across subjects. Use identical intervals, labels and denominators for all rules. Also report false-alarm and miss time at 50%, the original first call, the trigger timeline, and a simulated observation delay using the existing twice-hourly UTC schedule. Report training cases in which one competing switch precedes a later deployment. Never infer live latency from registry timestamps.

Require lower overall integrated Brier loss than holding Phase 105, no extra false-alarm or miss time on any release, both outcomes and no worse loss per period, improvements in at least two independent release families and strictly lower loss after removing any one connected family. Require no greater loss than holding under simulated polling. Withhold promotion if any test fails. Verify with independent replay, arithmetic proofs, controls and the isolated query-only Lab.

## Forward comparison

Bind the rule and Phase 105 commitment before each publication deadline. Require all 20 timely records and 420 original windows. Keep scheduled observations separate from registry-time replay. Use read-only monitoring, log actual sampling times and flag gaps. No retrospective edits, trial restart, votes, governance permissions or automatic promotion.
