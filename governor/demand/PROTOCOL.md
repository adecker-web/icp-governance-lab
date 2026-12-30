# Phase 26 · Paying agents and the end of NNS staking

This plan specifies a new demand experiment on the [corrected Phase 25 grid](../optimizer/PROTOCOL.md). We have seen the underlying scenarios. The eight reserved cases remain sensitivity checks. They do not establish causal effects or real-world probabilities.

## Question and constraints

The [mandate](../../MISSION.md) fixes the exit. At the final transfer of authority to independent, verifiable AI, end governance staking and new rewards, unlock all neurons and preserve earned maturity. Assume the separate nICP and cICP wind-down terms have been approved. Keep paying nodes and replacement governance. No amount of compute usage proves the governance system is ready. The model cannot spend, vote or move assets.

Use all 27 full exits (IDs 81–107), all 24 existing cases and years 1, 5, 10 and 20 after handover. Policy 0 serves as a benchmark only. Retain the same December 30 opening balances, six-month fit, provider conversion lag, reward and legacy maturity mechanics, 5% discount and acquisition cohorts. No tuning of the observed inputs.

## What counts as an extra sale

Add a constant annual amount D of external agent spending in XDR, evenly each month from handover. D buys fresh ICP-to-cycle conversions on top of base demand and any customers already modeled from adoption programs. Count that conversion once. Exclude recycled or prepaid cycles, subsidies, payment transfers and non-compute revenue. Maintain the active agent base by replacing departures. This deliberately tests the revenue requirement separately from how to attract customers.

Reserve fresh capacity for each additional unit of work at the scenario's marginal cost divided by the plan tariff. The monthly burn from D uses the scenario conversion rate. Incremental provider issuance uses the opening trailing rate for month one and the scenario rate thereafter. Base provider savings apply only to existing infrastructure. The incremental spending is already realized at each plan's tariff, after elasticity and adoption effects.

## Solve for four outcomes

Search the [fixed grid](design.json) from zero through 500M XDR per year in 1,000 XDR steps. Reject any path that exhausts issued supply during any month. A missing solution is reported separately from zero. Require the following conditions for the joint target every year through the horizon.

1. The net burn from added agents after marginal capacity covers replacement governance issuance. The ledger already contains that issuance. Do not charge it twice.
2. Both cohorts reach 100% of the continued-staking discounted paid-use index. Use each year's paid compute spending per issued ICP plus unpaid maturity, summed from the start and discounted at 5%. The benchmark credits the original staker with pro rata new awards without reinvestment. This measures the loss of rewards through a proxy for holder value. It does not repay anyone in ICP.
3. Issued supply shrinks by at least 1 ICP in each year, including legacy conversions, provider and program costs, fees and burns. Also report parity and contraction in the selected year alone to distinguish late progress from sustained success.
4. Find the smallest D meeting all three tests. Report the year imposing the highest requirement. For each scenario and horizon minimize the joint sales requirement over the 27 exits. Break ties by the highest weaker-cohort index at that amount and then lowest plan ID.

For attribution, repeat the staking benchmark with the **same** D and its own capacity costs at unchanged fees. Show both cohort comparisons at the joint threshold. This check exposes advantages driven by additional customers who might also have arrived under staking. It does not affect selection. The modeled same-demand benchmark may be unavailable if it exhausts supply.

## Maximize holder value at equal spending

At each of 0, 10M, 20M and 25M XDR in annual added sales, consider plans with positive issued supply in all 16 design cases. Calculate the ratio of each group's index to the best full exit for that group in each case. Maximize the lowest ratio using parts per million and lower IDs to break ties. Score against the full valid exit set. Report the number of cases meeting all three targets and the best qualifying plan separately, leaving it empty when no plan passes all 16. Report the eight reserved cases only after selection. The primary optimization is at year 20. Unbounded sales or a near-zero denominator do not define a meaningful optimum.

## Evidence

Publish the design, deterministic Wasm and independent JavaScript replay, all results via CSV, signed Training Lab certificate, tests and dashboard. Test the boundary immediately below each threshold, nonpositive margins, original ledger reproduction, exclusion of staking, sensitivity to shared demand, and isolation of reserved cases. Simulated agent counts use the [IMF's December 30, 2026 rate](https://www.imf.org/external/np/fin/data/rms_mth.aspx?reportType=CVSDR) of 1.32517 USD per XDR. Round required agents up. Show alternatives for spend and the fraction reaching new conversions.

[ICP network economics](https://docs.internetcomputer.org/concepts/network-economics/) · [Cycles and XDR](https://docs.internetcomputer.org/concepts/cycles/) · [Data and limits](../economics/) · [Original scenarios](../optimizer/design.json)
