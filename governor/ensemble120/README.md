# Phase 120 · Can five forecasts beat one?

[Compare forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?ensemble120) · [Forecast CSV](forecasts.csv) · [Opening certificate](opening.json) · [Read-only Lab](https://dashboard.internetcomputer.org/canister/qczxa-vaaaa-aaaeo-qabta-cai) · [Training and readiness review](STATUS.md)

**Keep Phase 118 as the reference.** The five-method blend improved on Phase 118 in 10 of 18 comparisons and split evenly with Phase 119. A simple median of the five predictions won 10 comparisons against the blend. More sophisticated weighting has yet to demonstrate a consistent advantage.

## Historical replay

Every row compares the same 252 outcomes. Each measure and horizon has its own mean absolute error (MAE). The first three columns count those 18 comparisons. The final column counts individual historical predictions, giving greater influence to the shorter horizons.

| Comparator | Blend lower MAE | Equal | Blend higher MAE | Individual wins / ties / losses |
| --- | ---: | ---: | ---: | ---: |
| Phase 118 matched periods | 10 | 0 | 8 | 105 / 38 / 109 |
| Phase 119 selection | 9 | 0 | 9 | 124 / 36 / 92 |
| Equal weights | 10 | 1 | 7 | 112 / 42 / 98 |
| Median of five | 8 | 0 | 10 | 103 / 38 / 111 |
| Last observation | 11 | 0 | 7 | 147 / 34 / 71 |
| Full trend | 15 | 0 | 3 | 135 / 19 / 98 |
| Learned weights without the pattern bonus | 11 | 3 | 4 | 103 / 54 / 95 |

The blend beat both the unchanged forecast and full trend in 8 of 18 comparisons, versus 6 for Phase 118 and 4 for Phase 119. Its nominal 80% ranges covered 220 of 252 outcomes (87.3%). The earlier two models each covered 209. Wider ranges can improve coverage. The dates overlap across horizons, and the six series can move together. These counts provide no guarantee of future accuracy or independent observations.

| Measure | Days | Phase 118 MAE | Phase 119 MAE | Phase 120 MAE | Median MAE | In range |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Locked ICP | 7 | 193,437.88 | 212,003.58 | 186,956.24 | 187,231.12 | 18/24 |
| Locked ICP | 14 | 317,087.99 | 352,377.60 | 346,492.55 | 350,310.92 | 12/12 |
| Locked ICP | 28 | 541,278.83 | 639,955.64 | 471,581.83 | 499,045.61 | 5/6 |
| Dissolved ICP | 7 | 305,716.40 | 290,754.40 | 303,625.80 | 301,979.52 | 21/24 |
| Dissolved ICP | 14 | 611,072.39 | 489,364.13 | 568,141.79 | 522,548.66 | 11/12 |
| Dissolved ICP | 28 | 1,048,943.08 | 984,316.77 | 1,067,822.94 | 1,129,589.01 | 6/6 |
| Unstaked maturity | 7 | 67,031.31 | 69,397.79 | 63,644.36 | 62,048.16 | 22/24 |
| Unstaked maturity | 14 | 113,669.97 | 143,171.18 | 113,539.18 | 121,489.40 | 11/12 |
| Unstaked maturity | 28 | 297,510.66 | 273,527.36 | 129,838.74 | 127,662.55 | 6/6 |
| Staked maturity | 7 | 31,667.96 | 25,994.43 | 26,431.23 | 24,300.13 | 22/24 |
| Staked maturity | 14 | 87,056.27 | 52,538.54 | 53,353.18 | 50,333.80 | 11/12 |
| Staked maturity | 28 | 79,025.51 | 114,579.13 | 93,210.55 | 98,215.53 | 6/6 |
| Active providers | 7 | 0.79 | 0.79 | 0.92 | 0.79 | 17/24 |
| Active providers | 14 | 1.17 | 1.25 | 1.33 | 1.17 | 8/12 |
| Active providers | 28 | 1.83 | 2.00 | 1.50 | 1.83 | 5/6 |
| Daily base XDR | 7 | 125.26 | 123.50 | 138.64 | 127.47 | 23/24 |
| Daily base XDR | 14 | 233.80 | 233.10 | 255.35 | 239.89 | 11/12 |
| Daily base XDR | 28 | 410.47 | 434.81 | 412.15 | 429.89 | 5/6 |

## What the blend learned

The [design](design.json) was set locally before this run. The earlier results were already known when designing it. This historical comparison is development evidence. The January targets were still in the future at certification.

1. Use the [same 354 calendar dates](../prediction118/) through January 1, 2027 and the [same five candidates](../adaptive119/) as Phase 119. The four balance series have one known April gap. The earlier method skips incomplete comparisons. At each weekly origin use the last value, the full or half 28-day trend, the median of nine weekly changes multiplied by the number of weeks, and the Phase 118 estimate.
2. For each measure and horizon use the most recent 12 or fewer non-overlapping periods whose outcomes were at least two days old at the origin. Give a period double weight if its four-week pattern matches the current one. Classify all zeros as flat and at least three increases including the last as rising. Use the opposite rule for falling. Other observations are mixed.
3. Initialize each method with 16 points, equivalent to four all-tied periods. Award two points for each rival with larger absolute error and one per tie. Apply the period weight, normalize all five totals and round the weighted average once, half up. One method can earn at most eight points per unit of period weight. Its share remains below 40%. The three related last-value and trend candidates can still move together.
4. Use the blend's prior weekly absolute errors with the same two-day delay to set an empirical radius at one-based rank ⌈0.8(n+1)⌉. Bound the lower endpoint at zero. The calibration windows can overlap. Record each earlier model's prediction and the controls on the identical dates.
5. Test 24, 12 and 6 non-overlapping periods within each measure at 7, 14 and 28 days. The primary comparison counts the 18 MAE differences against Phase 118. Keep the units separate. There is no automatic promotion.

For January 8 locked ICP, the five weights are 22%, 23%, 26.5%, 13.5% and 15%. The blend predicts 243,973,001.52 ICP, versus 244,005,365.96 for Phase 118 and 243,968,292.67 for Phase 119. Across the 18 targets, individual weights range from 3.57% to 31.43%. The January 15 unstaked maturity estimate has zero matching patterns in 12 periods. Its weights come entirely from the prior and unmatched periods.

## January scoring

The Lab certified [18 forecasts](forecasts.csv) at **05:52:10 UTC on January 2, 2027**. Their horizons start at January 1, so the lead from publication is shorter. The blend differs from Phase 118 on 16 forecasts and from Phase 119 on 16. All three phases retain their original values.

[Scoring](score.mjs) reuses the public governance metrics archive and signed node reward queries. Checks open on January 10, 17 and 31 at 00:00 UTC for January 8, 15 and 29 respectively. One read per source supplies the same observations to all comparisons. Missing data stay unscored. Corrections to the archive may affect later reads. Checking on demand leaves the prior forecast ledger, live reviewer, voting permissions and trial unchanged.

## Reproduce the results

Run `make bench` at the repository root for the [offline suite](../../benchmarks/v1/). For the full Lab tests, use the [existing toolchain](../bounded100/README.md#reproduction) with Node 24, Python 3.12, Motoko 2.3.1 and Lean 4.19. Run one of the following from the governor directory.

~~~sh
bash ensemble120/verify.sh
bash ensemble120/verify.sh --lab
bash ensemble120/verify.sh --live
~~~

[Compilation](compile.mjs) verifies Phase 119's saved certificate, which also checks Phase 118, and rebuilds 702 weekly cases for the 18 series and horizons. It binds the input series, Phase 118 estimates, parent record, protocol and outputs. The [Motoko Lab](Blend.mo) receives the measurements and Phase 118 estimates and computes the other methods, selection, weights and controls. Its [interface](ensemble120.did) is query-only. The [browser](api.mjs) verifies the deployed module and certified record and independently rebuilds the outputs.

The default tests compare all 576 rows with [independent Python arithmetic](audit.py), run 80 local WebAssembly queries, replay 252 origins with later observations removed and exercise 2,862 individual omissions for arithmetic bounds. Those omission tests do not establish that the blend wins after each removal. [Nine Lean proofs](Rules.lean) cover arithmetic and timing properties. The UI tests exercise all 126 selections, pending and partial outcomes, ties and corrupt receipts.

The second command adds 41 live query checks. The third also refetches the historical records. For current scores run `mkdir -p build/120 && node ensemble120/live.mjs` and inspect `build/120/outcomes.json`. To check the seven departments' present controller overlaps run `node ensemble120/control.mjs`. This read-only test cannot establish independent ownership of different keys.

## Result layout

The [results](results.json) use the six measures in table order and increasing horizons. The [design](design.json) specifies candidate and comparison order. Units are hundredths of ICP or ICP equivalent, whole providers and ten-thousandths of XDR. Day zero is January 13, 2026.

- Forecasts contain measure, horizon, origin and target in UTC seconds, pattern, number of periods, matching count, calibration count, range endpoints, eight estimates, five point totals and total points. Historical rows replace the timestamps with the origin day index and actual value.
- Summaries contain measure, horizon, case count, eight sums of absolute error and the number of outcomes inside the blend's range.
- Method rows contain index, proposed level, weighted points, points without the pattern bonus and weighted sum of absolute errors. Evidence rows contain start and end indices, pattern, period weight, observation and five candidates.
- Outcome rows contain forecast index, observation, eight errors and range indicators for Phase 120, Phase 118 and Phase 119.
