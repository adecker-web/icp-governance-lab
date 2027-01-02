# Phase 119 · When should the model switch?

[Compare five methods](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adaptive119) · [Forecast CSV](forecasts.csv) · [Certified record](opening.json) · [Read-only Training Lab](https://dashboard.internetcomputer.org/canister/ql244-diaaa-aaaeo-qabsq-cai)

**Keep Phase 118 as the reference model.** On the same 252 historical tests, the adaptive selector had lower mean absolute error in 8 of 18 measure and horizon comparisons, tied in 1 and had higher error in 9. It improved on all three horizons for dissolved principal and lost on all three for locked principal. The evidence supports running the selector alongside Phase 118.

| Historical comparison | Phase 119 lower error | Equal | Phase 119 higher error |
| --- | ---: | ---: | ---: |
| Against unchanged values | 10 | 5 | 3 |
| Against the 28-day trend | 10 | 0 | 8 |
| Against half the trend | 12 | 1 | 5 |
| Against the median weekly change | 8 | 4 | 6 |
| Against Phase 118 | 8 | 1 | 9 |

Across individual forecasts, Phase 119 beat Phase 118 81 times, tied 91 times and lost 80 times. Counting individual wins weights short horizons more heavily and ignores the magnitude of errors. Our primary comparison uses average absolute error within each measure and horizon, keeping units separate. Phase 119 beat both the unchanged and 28-day trend baselines in 4 comparisons. Phase 118 did so in 6. The two models' nominal 80% ranges each contained 209 of 252 outcomes.

## January challenge

The [Lab](Lab.mo) certified 18 separate estimates on **January 2, 2027 at 05:32:48 UTC**. Both phases use January 1 observations. The lead time from certification is shorter than the horizon from the observation date. All 18 [Phase 118 forecasts](../prediction118/forecasts.csv) retain their original values. Four estimates agree and 14 differ.

| Measure | January 8 | January 15 | January 29 |
| --- | ---: | ---: | ---: |
| Locked ICP | 243,968,293 | 244,072,769 | 243,863,816 |
| Dissolved principal in neurons, ICP | 43,687,752 | 43,687,752 | 43,687,752 |
| Unstaked maturity, ICP equivalent | 97,005,354 | 97,141,382 | 97,003,848 |
| Staked maturity, ICP equivalent | 17,921,324 | 17,882,366 | 17,967,561 |
| Providers with positive base rewards | 64 | 64 | 62 |
| Daily base rewards, XDR | 39,967.06 | 39,967.06 | 39,865.77 |

The selector chose no change 8 times, half the trend 5 times, median weekly change 3 times and Phase 118 twice. The full trend won no January selections. The [exact forecasts](forecasts.csv) include all five candidates, the chosen method and uncertainty range for every target. This table rounds only for display.

For January 15 provider activity, Phase 118 projects 63 and the selector retains 64. The new 80% range is 63–65. For January 8 locked ICP, half the trend reduced weighted historical error by 7.0% relative to no change in the selected window. That selection advantage may disappear in future observations. In the broader historical comparison the selector averaged 212,003.58 ICP of error at seven days versus 193,437.88 for Phase 118.

## What the selector can know

The [design](design.json) was set before running the Phase 119 comparison. The earlier Phase 118 results were already known. All historical scores are development evidence. The January predictions provide a separate forward test.

1. Reuse [354 daily dates](../prediction118/) and the same four holder balances and two provider measurements. Form weekly forecasts beginning April 10, 2026. Work separately for each measure and forecast horizon.
2. Evaluate five candidates in a fixed tie order. Keep the last observation, extend the preceding 28-day change at its full rate, extend it at half rate, repeat the median of the prior nine weekly changes, or use the [Phase 118 matched-period model](../prediction118/model.mjs). Keep point predictions nonnegative and round changes to the nearest measurement unit, with half units rounded away from zero.
3. Classify the latest four weekly changes as flat when all are zero, rising when at least three are positive including the latest week, falling under the opposite condition and mixed otherwise. This measures recent movement in that series. It cannot identify economic causes.
4. Use up to 12 previous completed periods of equal length, starting with the most recent and excluding shared daily changes. A period's target date plus two days must be on or before the current origin. Current features use observations through the origin. Past errors with the same pattern count twice. Other errors count once. The January 15 unstaked maturity estimate had zero matching patterns among its 12 periods, which the dashboard flags.
5. Keep the unchanged value unless at least four periods are available, a challenger cuts weighted absolute error by at least 5% and it still has lower error after omitting any one period. For each candidate the implementation subtracts its largest single positive gain from its total gain. A strictly positive remainder passes this check. Choose the lowest weighted loss among the qualifying methods.
6. Compute the error range from the selector's own earlier weekly absolute errors after the same two-day delay. Use one-based rank ⌈0.8(n+1)⌉ and bound the lower endpoint at zero. The calibration sample can contain overlapping periods. These empirical ranges have no guaranteed future coverage.

The replay uses 24 seven-day, 12 fourteen-day and six twenty-eight-day periods for each measure from July 17, 2026 through January 1, 2027. Periods do not overlap within each measure and horizon. Tests can share observations across measures and horizons. The archive cannot reconstruct every publication delay or revision.

| Measure | Days | Phase 118 MAE | Phase 119 MAE | Phase 119 range coverage |
| --- | ---: | ---: | ---: | ---: |
| Locked ICP | 7 | 193,437.88 | 212,003.58 | 18/24 |
| Locked ICP | 14 | 317,087.99 | 352,377.60 | 11/12 |
| Locked ICP | 28 | 541,278.83 | 639,955.64 | 5/6 |
| Dissolved ICP | 7 | 305,716.40 | 290,754.40 | 21/24 |
| Dissolved ICP | 14 | 611,072.39 | 489,364.13 | 11/12 |
| Dissolved ICP | 28 | 1,048,943.08 | 984,316.77 | 6/6 |
| Unstaked maturity | 7 | 67,031.31 | 69,397.79 | 22/24 |
| Unstaked maturity | 14 | 113,669.97 | 143,171.18 | 11/12 |
| Unstaked maturity | 28 | 297,510.66 | 273,527.36 | 5/6 |
| Staked maturity | 7 | 31,667.96 | 25,994.43 | 23/24 |
| Staked maturity | 14 | 87,056.27 | 52,538.54 | 11/12 |
| Staked maturity | 28 | 79,025.51 | 114,579.13 | 6/6 |
| Active providers | 7 | 0.79 | 0.79 | 17/24 |
| Active providers | 14 | 1.17 | 1.25 | 8/12 |
| Active providers | 28 | 1.83 | 2.00 | 4/6 |
| Daily base XDR | 7 | 125.26 | 123.50 | 17/24 |
| Daily base XDR | 14 | 233.80 | 233.10 | 8/12 |
| Daily base XDR | 28 | 410.47 | 434.81 | 5/6 |

## How January outcomes will be scored

[Scoring](score.mjs) reads each outcome once for both phases, using the [Phase 118 readers](../prediction118/outcomes.mjs). Checks open at 00:00 UTC on January 10, 17 and 31, two days after each observation date. The dashboard runs them on demand. It uses the Lab's certified time and compares the two models against exactly the same values.

The four balances come from the public governance metrics archive over HTTPS. The two service measures come from signed queries to the node rewards canister using algorithm version 2. A provider counts for a day when its base reward is positive. Base rewards describe service, independent of when payments occur. If one source is unavailable, the other can still be scored. Unavailable values have no score. A later correction in a source could change a score on refresh.

These forecasts track observations under prevailing conditions. They cannot establish what ending staking would cause. Phase 119 leaves the language model weights, Phase 118 predictions, trial, voting permissions and existing forecast ledger unchanged.

## Verification and reproduction

[Compilation](compile.mjs) checks the Phase 118 certificate, rebuilds its estimates for all 702 weekly cases and compares the shared historical tests and January forecasts. The [Motoko program](Select.mo) receives the observations and Phase 118 estimates, computes the other four candidates and selects the method. The [interface](adaptive119.did) contains queries only. The [browser verifier](api.mjs) checks the program hash and certified record, rebuilds the comparison and requires matching results. A calculation on supplied values carries no evidence that the event happened.

From the governor directory, use the [existing setup](../bounded100/README.md#reproduction) with Node 24, Python 3.11+, Motoko 2.3.1 and Lean 4.19. Run one of the following commands.

~~~sh
bash adaptive119/verify.sh
bash adaptive119/verify.sh --lab
bash adaptive119/verify.sh --live
~~~

The default rebuilds the Lab and dashboard, checks all 576 rows against [an independent replay](audit.py), runs 80 queries on the compiled WebAssembly in a local test host and checks earlier dashboard views. The tests repeat the historical forecasts with later data removed and check 6,538 single-period omissions. The nine [Lean theorems](Rules.lean) cover arithmetic properties including the omission rule and timing. Forecast accuracy remains an empirical question.

The second command adds 41 live query checks, verifies the opening record and checks any available outcomes. The third also rechecks the underlying historical data against the original sources. For a current read alone, run `mkdir -p build/119 && node adaptive119/live.mjs`. That writes `build/119/outcomes.json` locally.

The [results](results.json) use the measure order above and horizons of 7, 14 and 28 days within each measure. Integer units are hundredths of ICP or ICP equivalent, whole providers and ten-thousandths of XDR. Forecast timestamps use UTC seconds. Day indices start at zero on January 13, 2026. The method and condition indices follow [design.json](design.json) starting at zero.

- **Forecasts** give measure, horizon, origin, target, condition, selected method, prediction, range limits, five candidate predictions, prior period count, matching period count, total weight and calibration count.
- **Summary** gives measure, horizon, test count, absolute error sums for the selector and five candidates, wins, ties and losses against Phase 118, range coverage count and five selection counts.
- **Details** give method, prediction, weighted loss, remaining gain after removing the largest positive gain and eligibility for each method. **Evidence** gives start and end index, condition, weight, outcome and the five candidates for each prior period.
- **Tests** give measure, horizon, origin index, outcome, condition, selected method, prediction, range limits, five candidates, prior period count and matching period count.
- **Outcome rows** give forecast index, observed value, absolute errors for the selector and five candidates, then range coverage indicators for the selector and Phase 118.
