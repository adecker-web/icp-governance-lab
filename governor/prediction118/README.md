# Phase 118 · What will holders and providers do next?

[Forecast dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?prediction118) · [Exact forecasts and baselines](forecasts.csv) · [Certified record](opening.json) · [Read-only Training Lab](https://dashboard.internetcomputer.org/canister/qm32i-oqaaa-aaaeo-qabsa-cai)

**The Lab beat both simple baselines in 6 of 18 historical comparisons.** The average errors were lower than an unchanged value in 11 comparisons. The model is experimental. Every January forecast stays in the record, including the ones for which a baseline performed better in the historical tests.

## Forecasts for January 2027

The [opening certificate](opening.json) binds all 18 forecasts to the Lab at **January 2, 2027 at 05:07:38 UTC**, before the first target. The horizons are measured from the January 1 observation date. Time from publication to the target is shorter.

| Measure | Jan 1 observed | Jan 8 | Jan 15 | Jan 29 |
| --- | ---: | ---: | ---: | ---: |
| Locked ICP | 243,863,816 | 244,005,366 | 244,147,049 | 244,180,780 |
| Dissolved principal still in neurons, ICP | 43,687,752 | 43,693,015 | 43,639,214 | 43,100,028 |
| Unstaked maturity, ICP equivalent | 97,005,856 | 97,073,389 | 97,252,052 | 97,471,741 |
| Staked maturity, ICP equivalent | 17,797,171 | 17,921,324 | 17,940,323 | 18,043,695 |
| Providers earning positive base rewards | 64 | 64 | 63 | 63 |
| Base rewards per day, XDR | 39,967.06 | 39,967.06 | 39,916.42 | 39,865.77 |

The table rounds for readability. Scoring uses the exact [committed integers](results.json). These forecasts describe aggregate balances and service activity under existing rules. A smaller provider count cannot establish permanent departures. Withdrawals, sales, individual intent and the causal effect of ending staking remain unobserved. [Phase 117](../behavior117/) therefore retains its explicit response assumptions.

## How January will be scored

- Each target becomes eligible at 00:00 UTC two days after the target date. Scoring opens January 10, 17 and 31. The delay allows the full provider service day to pass and gives the sources another day to report.
- Open the [dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?prediction118) to run the checks. The [reader](outcomes.mjs) uses the verified IC time from the live Lab. It requests exact target dates, verifies the principal identity, and compares the locally computed errors with the Lab. Missing or inconsistent observations remain unscored. A source failure can leave a partial result. The on-demand read does not schedule a job or write to the forecast ledger.
- For each target compare the absolute error of the forecast with two fixed alternatives. The first repeats the last observation. The second extends the preceding 28-day change linearly. Count a strict win when both alternatives have larger error. Report ties for lowest error separately. Count an observation on either endpoint of its original range as covered.
- The public archive can change. Each result reflects the available source records at the time of the check. The command below writes the read time, target dates, observations and scores to the local build directory. The opening certificate fixes the forecast, without certifying future observations.

## Why the provider estimate changed

The initial model took the median of 21 similar historical changes. Eleven of the 21 matches for January 15 contained the same November 20 drop from 74 to 67 providers. It projected another seven-provider drop from 64 to 57. The revised seven matches span separate outcome windows. Their changes were −7, 0, −2, 0, −1, −1 and 0. The median of −1 gives 63. Both versions are preserved in the [forecast file](forecasts.csv).

The revision also changed the number of matches, so the comparison cannot attribute the entire difference to overlap alone. It reduced historical mean absolute error in 12 of 18 comparisons. **The revision was chosen after inspecting the data.** The historical replay is a development test. The January records provide the first genuinely forward comparison for this model.

## Training and evaluation

1. Align 354 daily dates from January 13, 2026 through January 1, 2027. Fit each measure and horizon separately. At each weekly starting date, search the preceding record for dates with available 7-day and 28-day changes and a completed outcome for that horizon. Skip missing endpoints.
2. Rank matches by four times the absolute difference in 7-day changes plus the absolute difference in 28-day changes. The factor of four expresses both on a comparable time scale. Prefer newer matches on a tie.
3. Accept the closest matches in order, skipping forward windows that share any daily change with an accepted match. Adjacent windows may share an endpoint. Use seven changes and pad with zeros if the early history is too short. All 18 January forecasts have seven real matches. Add the median change to the starting value. Bound each estimate and lower endpoint at zero.
4. Beginning April 10, issue weekly historical predictions. At each start, form a range using earlier absolute errors whose target date has already passed or equals the start. For n errors, use the error at one-based rank ⌈0.8(n+1)⌉ on each side of the estimate. Calibration windows can overlap. These empirical ranges target 80% coverage without guaranteeing it.
5. From July 17, test consecutive non-overlapping windows within each measure and horizon through January 1. Each measure has 24 weekly, 12 two-week and six four-week tests. Report mean absolute error separately in each unit. The 252 observations share dates across measures and horizons and are not independent trials. Historical reporting delays and earlier versions of the data cannot be reconstructed from this snapshot.

| Measure | Horizon | Lab MAE | Unchanged MAE | Trend MAE | Covered |
| --- | ---: | ---: | ---: | ---: | ---: |
| Locked ICP | 7 days | 193,437.88 | 198,492.08 | 201,975.62 | 20/24 |
| Locked ICP | 14 days | 317,087.99 | 376,721.66 | 353,680.00 | 11/12 |
| Locked ICP | 28 days | 541,278.83 | 508,024.73 | 636,826.74 | 5/6 |
| Dissolved ICP | 7 days | 305,716.40 | 290,754.40 | 417,177.89 | 21/24 |
| Dissolved ICP | 14 days | 611,072.39 | 491,620.96 | 732,695.39 | 12/12 |
| Dissolved ICP | 28 days | 1,048,943.08 | 947,079.41 | 1,621,608.93 | 6/6 |
| Unstaked maturity | 7 days | 67,031.31 | 114,710.25 | 62,861.18 | 19/24 |
| Unstaked maturity | 14 days | 113,669.97 | 209,401.27 | 114,218.63 | 11/12 |
| Unstaked maturity | 28 days | 297,510.66 | 333,769.03 | 114,814.65 | 5/6 |
| Staked maturity | 7 days | 31,667.96 | 59,878.28 | 26,939.10 | 22/24 |
| Staked maturity | 14 days | 87,056.27 | 119,756.57 | 51,777.76 | 11/12 |
| Staked maturity | 28 days | 79,025.51 | 239,513.13 | 99,709.42 | 6/6 |
| Active providers | 7 days | 0.79 | 0.79 | 1.12 | 18/24 |
| Active providers | 14 days | 1.17 | 1.25 | 1.67 | 8/12 |
| Active providers | 28 days | 1.83 | 2.50 | 1.67 | 4/6 |
| Daily base XDR | 7 days | 125.26 | 123.50 | 189.89 | 17/24 |
| Daily base XDR | 14 days | 233.80 | 233.10 | 327.31 | 8/12 |
| Daily base XDR | 28 days | 410.47 | 466.19 | 464.47 | 5/6 |

The model beat the unchanged value in 113 individual tests, tied it in 76 and lost in 63. The ranges covered 209 of 252 outcomes (82.9%). A win by average error can coexist with fewer individual wins when large misses have different magnitudes. Only six 28-day tests were available per measure.

## Sources and verification

The [holder series](../behavior117/history.json) comes from the [IC Dashboard archive](../behavior117/history.py). Observations are at midnight UTC, with four modeled balances and total principal as a consistency check. April 4 lacked dissolved principal and unstaked maturity, so the four holder inputs for that date remain unavailable. Balances use hundredths of ICP or equivalent. Maturity is kept separate from issued principal.

The [provider series](providers.json) aggregates daily signed queries to the [Node Rewards Canister](https://dashboard.internetcomputer.org/canister/sgymv-uiaaa-aaaaa-aaaia-cai) using algorithm version 2. The [collector](providers.mjs) matches eleven reporting periods against [Phase 116](../effects116/records.json) and adds December 14 through January 1. Each date contains the number of providers with a positive base reward and the sum of base rewards in ten-thousandths of an XDR. ID-level records stay out of the published data. Equipment mix, regional rates and missing records can affect the totals.

The [Motoko model](Learn.mo) fits the dated examples when the Lab is installed. The [client](api.mjs) verifies the module, subnet, time, input digests and certified results, then checks the [JavaScript replay](model.mjs). [Python](audit.py) independently checks the 414 rows using sets of calendar days. [Lean](Rules.lean) proves eight arithmetic properties, including the ordering of training and test windows. These checks support reproducibility. They cannot establish forecasting skill in advance.

The [query-only interface](prediction118.did) exposes the checkpoint, forecasts, historical summaries, matched dates and a calculator for user-supplied observations. A calculator result alone carries no evidence that an event occurred. The existing language model weights, trial, voting permissions and forecast ledger remain unchanged.

## Reproduction

From the governor directory, use the [existing setup](../bounded100/README.md#reproduction) with Node 24, Python 3.11+, Motoko 2.3.1 and Lean 4.19.

~~~sh
bash prediction118/verify.sh
bash prediction118/verify.sh --lab
bash prediction118/verify.sh --live
~~~

The default rebuilds the Lab and dashboard, compares the published data, verifies the opening certificate and tests missing outcomes and future-data isolation. The second adds live queries and rechecks the six January 1 values. The third also retrieves all provider days and the full holder archive. To check outcomes alone, run `mkdir -p build/118 && node prediction118/live.mjs`. Read `build/118/outcomes.json` for pending, partial or completed results.

The [machine-readable record](results.json) stores six measures in table order and three horizons per measure, shortest first. Dates in forecasts use UTC seconds. Day indices in tests and matches start at zero on January 13, 2026.

- **Forecasts** contain measure, horizon, last date, target, last level, estimate, unchanged value, trend, lower and upper range, number of eligible dates, calibration count, initial estimate and number of accepted matches.
- **Summary** contains measure, horizon, test count, sums of absolute errors for Lab, unchanged and trend, wins, ties and losses against unchanged, coverage count and the initial model's error sum.
- **Tests** contain measure, horizon, starting day index, observed outcome, estimate, unchanged value, trend, lower and upper range and initial model estimate.
- **Neighbors** contain the seven starting day indices, distances and subsequent changes for each forecast.
- **Outcome rows** contain forecast index, observed value, absolute errors for Lab, unchanged and trend, and an indicator for range coverage.
