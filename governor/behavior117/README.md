# Phase 117 · Would ending staking still lower supply?

[Try the calculator](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?behavior117) · [Read-only SSGI Training Lab](https://dashboard.internetcomputer.org/canister/qz4lf-pyaaa-aaaeo-qabrq-cai) · [Results](results.json) · [Inputs](lock.json) · [Certified checkpoint](opening.json)

**The timing depends heavily on how quickly holders convert earned maturity.** In the flat-demand model, stopping new rewards immediately originally left 9,584,287 fewer ICP in year six than continuing staking. An illustrative combination of earlier payouts, costlier provider replacements and lower demand reverses that result to 1,228,589 more ICP. The same example leaves 110,358,295 fewer ICP by year 20.

| Response assumptions | Cases with lower supply in year 6 | First year lower through year 20 under flat demand | First year lower through year 20 in all eight cases | Smallest year-20 advantage across cases |
| --- | ---: | ---: | ---: | ---: |
| Original | 8 of 8 | 2 | 6 | 66,021,147 ICP |
| Example | 2 of 8 | 7 | 10 | 51,220,275 ICP |
| Severe | 0 of 8 | 12 | 19 | 6,851,546 ICP |

Lower supply is relative to continuing staking. Supply can grow under both policies. The eight economic scenarios are equally displayed stress tests with no assigned probabilities. These dates are model years, and the first sustained advantage only covers the 20-year horizon. The results do not establish deflation, price appreciation, provider retention, voting quality or an optimal transition date.

## Reproduce the comparison

The [Phase 24 receipt](../economics/receipt.json) authenticates the archived simulation. The [compiler](compile.mjs) checks each pair of supplies against [Phase 114](../policy114/lock.json). It preserves the original December 2026 starting point and the [eight scenarios](../economics/design.json). The comparison covers immediate cessation of new rewards with earned maturity preserved versus continued staking. Phase 24 also has two other policies outside this comparison.

| Preset | Remaining maturity paid sooner | Provider work to replace | Premium on that work | Additional loss of non-fee burn | Released ICP offered for sale |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 0% | 0% | 0% | 0% | 0% |
| Example | 10% | 5% | 50% | 10% | 25% |
| Severe | 25% | 15% | 100% | 30% | 50% |

These are explicit choices for testing sensitivity. The observations below cannot identify responses to a system-wide end to staking. The calculator applies the five percentages to the immediate exit path alone.

1. Begin with the continued-staking supply minus the immediate-exit supply at the selected year-end.
2. Deduct the share of otherwise unpaid earned maturity converted early at face value. Earlier payouts reduce the amount still outstanding. Apply the fraction once to each year-end stock, without adding past stock adjustments again.
3. Deduct cumulative provider cost times the replaced share times the premium. The original payment is already included. The example replaces 5% of work at 1.5 times the original rate, increasing the aggregate cost by 2.5%.
4. Deduct cumulative non-fee burn times the lost share. The decrease is additional to any demand change in the original scenario. Transaction fee burn stays fixed.
5. Show released principal times the share offered separately. Existing tokens can change hands without increasing supply. No sale, price impact or feedback into demand is assumed.

For example, in year six under flat demand, early payout adds 8,436,085 ICP, replacement adds 1,818,867 ICP and lost burn adds 557,924 ICP. With only the payout changed, 11.36% is the largest early conversion that still leaves supply strictly lower. At 11.37% the advantage disappears. With the example's replacement and demand assumptions, that boundary falls to 8.54%. Even a zero early payout then fails to keep supply lower in all eight cases in year six.

The [model](model.mjs) uses archived whole-ICP inputs, integer basis points and exact intermediate arithmetic in hundred-millionths of an ICP. For a positive margin before early payouts, the largest qualifying basis point equals the margin in those units minus one, divided by the cost of one basis point, rounded down and capped at 10,000. A nonpositive margin returns −1. The all-case threshold takes the smallest of the eight limits. Strict comparisons precede display rounding. A tie does not qualify.

## What providers did under the readiness reductions

[Phase 116](../effects116/) held work fixed to isolate payment rules. Here the [collector](panel.mjs) retrieves the [readiness schedule](https://github.com/dfinity/ic/blob/a6ee4ba03e550b6aed63906ee095395bf2d998fc/rs/node_rewards/canister/src/canister/mod.rs#L214-L474) associated with [motion 142724](https://dashboard.internetcomputer.org/proposal/142724). It verifies the pinned source and matches seven period digests for 213 days of signed Node Rewards Canister queries, May 15 through December 13, 2026. Historical queries reflect the algorithm versions in the source records. The source revision alone cannot prove which binary was deployed each day.

Require positive base rewards on all 56 days immediately preceding July 15. Two providers did not qualify. Freeze membership before examining outcomes. Compare the first group with the other eligible providers in two 28-day windows before the change and the first 14, 28, 90 and 150 days afterward. The 150-day window ends December 11. A provider-day is one provider observed for one day.

| Group over 150 days | Positive every day, confirmed to possible | Positive provider-days | Missing provider-days | Daily base XDR vs prior 28 days | With gaps filled |
| --- | ---: | ---: | ---: | ---: | ---: |
| First 19 | 19 of 19 | 2,850 | 0 | 99.80% | 99.80% |
| Other 60 | 47–56 of 60 | 8,452 | 359 | 99.26% | 99.65% |
| 55 outside all four groups | 42–51 of 55 | 7,702 | 359 | 99.14% | 99.58% |

The first two groups' earlier 28-day indices were 100.00% and 99.84%. Over the first 14 days, before later reductions reached any comparison providers, they were 100.00% and 100.02%. Over 150 days, five comparison providers subsequently faced reductions for 501 provider-days. Removing them uses later information and serves only as a sensitivity check.

The lower continuity bound requires all days recorded and positive. The upper bound also counts providers with gaps but no reported zeros. Reported base XDR is summed over all recorded rows and divided by calendar days. The second index fills each gap with that provider's average in the preceding 28-day reference period. The resulting difference narrows from 0.54 to 0.15 percentage points. Equipment, regional schedules and prior readiness differ. The comparison cannot identify a causal effect, and a missing observation cannot establish an exit. Base reward continuity alone cannot prove service uptime.

## Holder balances

[Archive capture](history.py) reads five [IC Dashboard series](https://ic-api.internetcomputer.org/api/v3/governance-metrics/governance_total_locked_e8s?start=1767225600&end=1798847999) at midnight UTC from January 1, 2026 through January 1, 2027. All 365 complete rows pass the locked plus dissolved equals total staked check within 0.000001 ICP before rounding to 0.01 ICP. On April 4 dissolved principal and unstaked maturity were missing. The [series](history.json) omits that day without filling it. There are 334 overlapping 30-day changes with both endpoints present.

| Balance | Annual change in ICP or equivalent |
| --- | ---: |
| Locked principal | +4,215,923.90 |
| Dissolved principal still held in neurons | −11,247,182.47 |
| Total staked principal | −7,031,258.57 |
| Unstaked maturity | +5,523,018.99 |
| Staked maturity | +4,328,160.45 |

Changes in aggregate balances combine entries and exits. They cannot reveal sales or how many people would sell. Maturity balances are reported in ICP-equivalent units and kept separate from issued principal. The historical archive is an HTTP series. A separate [signed NNS query](holders.mjs) recorded the [current snapshot](latest.json) at January 1, 2027, 15:58:38 UTC and checked the integer principal identity. That snapshot has a different observation time and does not certify the historical series.

## Check the release

From the governor directory, use the [existing setup](../bounded100/README.md#reproduction) with Node 24, Python 3.11+, Motoko 2.3.1 and Lean 4.19.

~~~sh
bash behavior117/verify.sh
bash behavior117/verify.sh --lab
bash behavior117/verify.sh --live
~~~

The default checks archived evidence and rebuilds the canister and dashboard. The second adds live Lab checks. The third also re-fetches the daily provider calculations and balance series for comparison, then reads current NNS metrics into the build directory. A new metrics timestamp is expected.

[Python](audit.py) independently recomputes the 480 combinations of case, response preset and year with rational arithmetic. [Motoko](Response.mo) and [JavaScript](model.mjs) reproduce the same 143 checkpoint rows. [Lean](Rules.lean) proves seven arithmetic properties, including conservation of transferred principal and the strict threshold calculation. The proofs cover arithmetic under the model assumptions. They do not validate those assumptions empirically.

The [query interface](behavior117.did) exposes five read-only methods. For custom responses, send the zero-based scenario index followed by the five controls in table order, in basis points. The premium permits 0–20,000 and the other rates 0–10,000. Invalid requests return an empty grid.

- **simulate** returns 20 rows with original advantage, early mint, extra provider cost, forgone burn, net advantage, exact sign, payout threshold and principal offered.
- **compare** returns the number of strict wins, minimum and maximum rounded advantage and shared payout threshold by year.
- **providers** returns group size, lower and upper continuity counts, positive and missing provider-days, reported and filled indices, lower and upper adjusted-to-base ratios with reductions reversed for rounding sensitivity, and covered days. Rates are basis points. The [panel](panel.json) stores aggregate sums only.
- **holders** returns opening, closing, annual change, minimum and maximum 30-day change, and number of eligible windows for each balance. Money values use hundredths.
- **checkpoint** returns the certified output and input digest. The [client](api.mjs) checks the code, certificate, expected subnet and agreement with local calculations. Custom queries are separately compared with local results.

The research canister has no voting, payment or update methods. This phase leaves model weights, the 90-day trial and the forecast ledger unchanged.
