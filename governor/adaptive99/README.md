# Phase 99 · Adaptive forecasting

[Inspect the weights](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adaptive99) · [Protocol](PROTOCOL.md) · [Frozen forecasts](lock.json) · [Results](report.json) · [Separate experiment](#separate-experiment)

**Keep Phase 99 advisory.** A new estimate of the arrival hour reduced median absolute error to 1.30 hours on 13 historical rollouts. Its narrower window missed one arrival. The learned weights lost to equal weights for both probability questions in September and again in October–December. Both false alarms at the first check remain on record.

This study uses previously inspected data. The [rules](https://github.com/adecker-web/icp-governance-lab/commit/c9b7d1f69f4a232fdd1f4a6ae96c50f341bade3f) preceded fitting and the [forecasts](https://github.com/adecker-web/icp-governance-lab/commit/ab8ad843b72d37c398f0520bf88f37c42a44d140) preceded [scoring](https://github.com/adecker-web/icp-governance-lab/commit/3b455617468151af08fc11970f08e463afbe3aa0). Historical replay cannot establish future performance.

## What changed

The two questions concern first rollout on any of the 47 tracked subnet records. Will a GuestOS version arrive by the end of the 21st daily window? Will it arrive within the next 24 hours? As in [Phase 98](../survival98/), the first check T is at 05:00 UTC at least 48 hours after filing. Events strictly before a check are visible. An arrival exactly at the check falls in the next interval. H includes the final noon deadline. Checkpoints while still waiting are at 0, 6, 12, 24, 48 and 72 hours after T.

The governor compares four estimates with the same starting probability from Phase 97. The first three use the [Phase 98 calculation](../survival98/model.mjs). The pooled clock uses all earlier releases, the release-type clock favors matching wording and the competing model checks related versions. The fourth estimate uses actual first arrival times. It spreads each arrival across 90 minutes on either side and adds one uniform observation across the horizon. The 10th, 50th and 90th percentiles of this fourth distribution give the timing window and median conditional on deployment. The timing improvement comes from this component. The weights affect only the two probability forecasts.

The [training reconstruction](data.mjs) uses 52 earlier delayed releases. For each of those, it selects only examples whose windows closed strictly before that release's T. With eight or more prior examples, it simulates all four methods from the common rollout rate in the eligible history. There are 42 such releases and 129 scored observations. At the six successive checkpoints the number still waiting falls from 42 to 35, 17, 16, 10 and 9.

The [learner](model.mjs) scores earlier mistakes at the same elapsed checkpoint. Each match on wording class, related-version eligibility or observed related arrival doubles a past observation's weight. It uses the inverse of the two accumulated squared errors plus a fixed prior. A new label halves the scores for release type and competition. The pooled and actual-time models each retain at least 12.5% weight. When a release has no eligible relative, competition would duplicate release type and receives zero weight. The equal-weight control includes all four outputs, including that duplicate. All probabilities use integer basis points.

## Results

There were 25 later filings. Two versions had already arrived by T. The 23 remaining releases contribute 94 scored checks, weighted equally by release. The 207 remaining daily checks and the original 525 any-transition windows are separate. Lower Brier scores mean smaller probability errors.

| Model | By deadline | Next 24 hours | Next-day zeros |
| --- | ---: | ---: | ---: |
| Pooled clock | 0.059407 | 0.111693 | 0 |
| Release type | 0.057748 | **0.106521** | 0 |
| Competition | **0.054685** | 0.110264 | 9 |
| Actual times | 0.059865 | 0.110418 | 0 |
| Equal weights | 0.056953 | 0.108002 | 0 |
| Phase 99 | 0.058245 | 0.109770 | 0 |

| Period | Checks | Equal by H | Learned by H | Equal next day | Learned next day |
| --- | ---: | ---: | ---: | ---: | ---: |
| September | 26 | 0.031168 | 0.032152 | 0.100456 | 0.101601 |
| October–December | 68 | 0.066053 | 0.067454 | 0.110665 | 0.112653 |

Phase 99 kept all 13 later deployments above the initial 50% decision threshold and raised two initial false alarms. The model avoided the nine 0% next-day estimates without invoking its precision floor. Those outcomes were negative, so removing the zeros alone does not demonstrate better accuracy. The change in deadline probability between the two possible peer observations was at most 2.40 percentage points across 60 applicable checks.

| Conditional timing | Inside nominal 80% interval | Mean width | Median error | Mean interval score |
| --- | ---: | ---: | ---: | ---: |
| Pooled clock | 12/13 | 28.82 h | 1.95 h | 30.76 h |
| Release type | 12/13 | 27.58 h | 2.00 h | 31.00 h |
| Phase 98 competition | 13/13 | 28.48 h | 3.98 h | 28.48 h |
| Phase 99 actual times | 12/13 | 25.13 h | 1.30 h | 28.19 h |

The interval score adds ten times the distance outside the interval to its width. [Proposal 144021](https://dashboard.internetcomputer.org/proposal/144021) arrived after 33.92 hours, about four hours beyond the new upper endpoint. That left September at 2/3 coverage, below the required 80%. The earlier chronological replay captured 21 of 33 arrivals. In the harder test, every earlier example bearing the test variant label was excluded at all fitting stages. Across 12 variants, next-day loss improved to 0.282081 from 0.283588 for pooled timing and 0.300686 for competition. Release type scored 0.275615. The new windows covered only three of six arrivals. Repeated versions, small groups and sparse late observations limit inference.

## Separate experiment

**Exploratory and outside the public comparison.** We designed this extension after seeing the results. It tests a specific question. Can the governor learn different weights for the two questions while placing a hard limit on cumulative extra squared error relative to equal weights?

For each release, the [pilot](pilot.mjs) fits two sets of nonnegative weights on a grid of 35 mixtures in quarter steps. The objective is the sum of each release's average squared probability error plus 0.01 times squared distance from equal weights. It starts with 42 earlier releases and adds only outcomes whose full deadline has passed. If the next-day probability exceeds the deadline probability, both move to their rounded midpoint. The comparison uses the same four experts as Phase 99.

We choose an illustrative cap of 0.01 in **cumulative** Brier loss for each question. This is a design parameter. For each question, let S be settled extra loss versus equal weights, R the sum of allowances still reserved and B the cap. Each new release reserves one quarter of the remaining room, rounded down in integer loss units.

```text
allowance = floor((B − S − R) / 4)
```

At most nine releases were open at once. When an outcome matures, we replace the allowance with the actual excess. If each excess is at most its allowance, the running upper bound S + R stays at most B. This applies separately to each question and does not require independent releases. It bounds the damage relative to the benchmark, which can itself be wrong. For 23 releases the worst permitted extra mean score is 0.01 / 23, or about 0.000435. It says nothing about individual forecast accuracy, the timing windows, voting risk or losses beyond the specified scoring rule.

**First test.** Before a change, enumerate the three possible answers. The subject arrives within a day, arrives later by H, or stays absent. The next-day outcome cannot be positive when the deadline outcome is negative. Move along the proposed correction in 32 equal steps, choosing the largest step that respects both limits for every feasible answer. This constrained 82 of 94 checks.

**Whole-history test.** A release has only one first arrival. Related-version evidence can switch from unseen to seen only once. The [second rule](paths.mjs) enumerates every distinct history at the six scoring times using each time and its 24-hour endpoint. The final finite endpoint represents later arrival by H, and a separate case represents no arrival. This gives 10 paths without a relative and 41 with one. For each question the rule checks all 33 step sizes, including zero, against the worst release-average increase. It chooses the feasible pair with the largest sum of steps and preserves the ordering of both probabilities at every check. This test changes both the level at which the limit is enforced and the freedom to take different steps, so their effects cannot be isolated here.

| Historical replay, 23 releases | By deadline | Next 24 hours |
| --- | ---: | ---: |
| Equal weights | 0.056953 | 0.108002 |
| Phase 99 | 0.058245 | 0.109770 |
| Separate weights without limits | 0.059339 | **0.105253** |
| [Check-by-check limit](pilot.json) | 0.057025 | 0.107886 |
| [Whole-history limit](paths.json) | 0.056958 | 0.107804 |

The unrestricted alternative reduced next-day loss by 2.55% versus averaging but raised deadline loss by 4.19%. With the whole-history limit, next-day loss fell by 0.18% and deadline loss rose by 0.009% on the observed replay. These changes are tiny. The [independent enumeration](../tests/adaptive99-pilot.mjs) checked both sides of every time boundary and the exact worst-case loss across 788 release paths. The 788 paths represent possible histories of the same 23 releases.

**Research context.** The approach draws on the idea of waiting for mature forecast losses in [Kim et al. (2026 preprint)](https://arxiv.org/abs/2609.29096) and accounting for outstanding feedback in [Qiu et al. (2026 preprint)](https://arxiv.org/abs/2610.28058). The finite enumeration and chosen budgets are specific to this test. We make no claim of mathematical priority. Useful next comparisons include [online conformal prediction](https://proceedings.mlr.press/v267/areces25a.html) for missed timing windows, [scoring an entire arrival distribution](https://proceedings.mlr.press/v105/v-yugin19a.html) and [sequential forecast comparisons](https://arxiv.org/abs/2110.00115) adapted to overlapping release families and delayed outcomes.

## Verification and prospective comparison

The [isolated SSGI Training Lab](Lab.mo) at `uglyg-qiaaa-aaaeo-qabiq-cai` fits the loss statistics and empirical distribution from the prepared lessons and timestamps at initialization. Its [two queries](adaptive99.did) expose the checkpoint and prediction function. The client verifies the [certified snapshot](opening.json) and [module hash](manifest.json), then checks the prediction values against the local calculation. The live Lab matched all 372 control inputs and [244 historical states](validation.json). The [test suite](../tests/adaptive99.mjs) checked 13,120 forecast states. [Lean](Rules.lean) proves arithmetic properties of the weight totals, probability order, initial estimate, interior limits and budget accounting. It does not prove implementation equivalence or predictive skill.

The [Python implementation](replicate.py) independently rebuilt the weights and predictions using the Phase 98 Python reference for the three earlier estimates. The [replay](score.py) reproduced all 129 training checks, 23 forecast paths, 42 chronological cases, 12 unfamiliar variants and [group scores](independent.json) from the same evidence. External replication remains open.

The [GitHub workflow](../../.github/workflows/icp-stall89.yml) uses the existing 20 eligible first filings starting January 2, 2027 at 05:00 UTC. The [first run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53190867482) passed with no eligible filings yet. The [publisher](forward.mjs) binds all starting probabilities, link states and observation branches to the original filing and Phase 98 record. The Python writer independently checks the commitments. Missing extensions cannot block earlier records. No backfills or substitutions are allowed. The [scorer](settle.mjs) waits for all 20 on-time records, complete data and 420 mature daily windows. Only the fixed Phase 99 model joins that comparison. The exploratory methods remain offline.

The [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial), previous forecasts, weekly comparison, frozen decoder, voting and execution permissions are unchanged.

## Reproduce

From `governor/`, use the [Phase 88 prerequisites](../select88/), Node 24, Python 3.11 or later and Lean 4.19. Run `bash adaptive99/verify.sh --offline` with local dependencies, or omit the flag to query the live Lab. Run `bash adaptive99/verify.sh --inputs` with restored proposal and registry archives. Use `--full` to rebuild earlier stages and collect inputs. To run the exploratory test alone, use `node adaptive99/pilot.mjs` and `node tests/adaptive99-pilot.mjs`.

With restored archives and decoder inputs, use GitHub Actions read access to inspect the prospective comparison.

```sh
python3 stall89/native.py restore
python3 -S select88/next.py fetch
python3 -S intent92/fetch.py
python3 stall89/witness.py
node adaptive99/settle.mjs
```
