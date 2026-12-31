# Phase 65 · Proposal consequences

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?impact65) · [Study plan](PROTOCOL.md) · [Opening receipt](opening.json) · [Live forecasts](reports/forecasts.csv) · [Prospective scores](reports/scores.csv) · [Historical cases](replay.csv) · [Exit scenarios](scenarios.csv)

**What changes if this proposal executes?** For compatible Standard Engine increases the Lab compares no execution, the proposed target and a half step. It also models the supply consequences of permanently ending staking. SSGI contributes one advisory reviewer. The original 90-day trial, voting authority, daily ledger and weekly outlook are unchanged.

The SSGI Training Lab installed the [query-only model](Impact.mo) at `774mm-gyaaa-aaaeo-qaaxq-cai` on December 31, 2026 at 20:57:19 UTC. The IC certified the saved opening at 20:57:30 UTC. Its three examples exercise the rollout model, staking exit and source checks. They are historical or hypothetical. The model has no voting, ledger, deployment or administrative methods.

## What the evidence supports

[Proposal 144973](https://dashboard.internetcomputer.org/proposal/144973) would leave the target at 20% if it had no effect, raise it to 40% on execution, or raise it to 30% under a hypothetical half step. This contrast follows from the requested settings with other changes held fixed. It does not measure realized traffic. A smaller increase still ships the same code. The Phase 11 source profile used 2,048 total exports and the candidate introduced a 1,100 limit. Both [144962](https://dashboard.internetcomputer.org/proposal/144962) and 144973 were followed by [144987](https://dashboard.internetcomputer.org/proposal/144987), which took the target back to zero. The incident cannot tell us what would have happened at 30%.

**The probability model did worse than the pooled rate.** The 58 later stages span 13 pairs with two positive labels attributable to one reversal action. The data are from an already studied period. A lower Brier score means less squared probability error.

| Estimate | Historical Brier error |
|---|---:|
| Pooled with Jeffreys smoothing | 0.03431068 |
| Stage, pace and size | 0.03445011 |
| Gen 2 similarity | 0.03455848 |

| Warning | Hits | Missed stages | False alarms |
|---|---:|---:|---:|
| Gen 2 risk of at least 10% | 0 | 2 | 0 |
| Exposure of at least 20 points or rapid continuation | 2 | 0 | 56 |
| Supplemental Phase 11 source check | 2 | 0 | 0 |

The exposure flag describes the size or pace of a move. It had no selectivity here. After seeing those results, we added the pre-existing [source check](../rollback/) as a separate comparison. It had already been designed with knowledge of this release. Its results are exploratory. We did not change the thresholds or use the source outcome to refit the probability model.

## Estimator and identification

- [Preparation](prepare.py) reads the [Phase 9 panel](../predict/frame.csv) and reconstructs the last executed predecessor strictly before filing. A new pair needs a completed predecessor and matching active release. Of 90 Standard Engine actions, 83 were increasing, compatible and mature. The evaluation starts at ID 144179. Earlier cases and later matured cases can train subsequent predictions. Each fit excludes every stage on the target ordered pair and requires a full seven days after execution before the new filing.
- A reversal means a later successful execution below that target on the same ordered pair within seven days, including the upper endpoint. More than one stage may point to the same action. No execution includes rejection or a failed execution with no change to the target. There is no reversal score for those paths. The model does not estimate vote outcomes.
- The [frozen Gen 2 decoder](../gen51/) encodes six prompts with 576 features each. They describe a new pair, a continuation under two hours or a later continuation, each crossed with a 20-point size threshold. We center and normalize the embeddings and round 5 + 5 times cosine similarity to weights from 0 to 10. This is a small fitted advisory layer over fixed representations. No new base decoder weights are trained.
- The [Lab](Model.mo) builds its indexed history at installation. Its pooled estimate is (events + 0.5) / (eligible + 1). The exact cell and similarity-weighted estimates each shrink toward the pool with 20 pseudo-observations. Similarity weights are in tenths. Rates are floored to basis points. An empty pool returns a missing estimate. The dashboard suppresses unmatched point estimates on the main cards and shows the raw model output under uncertainty.
- For the stage and tempo group let L and S be observed counts of large and small increases and l and s their reversal counts. Under consistency alone the finite-sample average effect of large versus small lies between (l − s − L)/(L + S) and (l − s + S)/(L + S). These worst-case bounds assign every unobserved binary outcome either zero or one. They include zero. They describe groups, not an effect estimate for the next proposal. A lack of overlap, shared incidents, hidden operational context and possible interactions across stages prevent a causal safety claim.

## Permanent exit

At handover every neuron's principal becomes withdrawable and no further staking rewards accrue. Principal is already issued. Previously earned maturity, provider payments, nICP and cICP redemption obligations survive. The [mandate](../../MISSION.md) requires separate backing, payout and simultaneous-withdrawal checks. This model does not establish those checks or approve a transition.

The [183 daily observations](../economics/observations.json) cover June through November 2026. We annualize observed token flows by 365/183 and floor each result to whole ICP. That gives 12,823,979 issued, 544,073 burned and 6,956,472 minted to providers per illustrative year. The daily reward-event samples annualize to 14,006,001 maturity units and can miss or repeat distributions. This constant-flow comparison uses a different interval and assumptions from the [weekly outlook](../outlook64/).

For a horizon of Y years and an assumed lag of D days, the eligible time is max(0, 365Y − D) days. The saving is the smaller of the awards assumed to convert and the non-provider issuance available after the protected reserve, each prorated to eligible time and floored. Everything outside that cap stays in issuance. The reserve is a stress parameter. It cannot verify funding for individual claims. A conversion share of zero gives no reduction from ending awards.

The dashboard starts with a **hypothetical** 90-day delay, 25% realization, a 25% protected residual, 250,000 additional ICP issued per year for replacement governance, and unchanged burn. The reference continues current flows solely for comparison. The simple exit isolates avoided issuance with no new costs. The modified exit adds the selected funding and burn changes. These are cumulative supply changes in ICP.

| After handover | Reference | Simple exit | Modified exit | Modified minus reference |
|---|---:|---:|---:|---:|
| 1 year | 12,279,906 | 9,641,790 | 9,891,790 | −2,388,116 |
| 5 years | 61,399,530 | 44,755,413 | 46,005,413 | −15,394,117 |
| 10 years | 122,799,060 | 88,647,442 | 91,147,442 | −31,651,618 |
| 20 years | 245,598,120 | 176,431,499 | 181,431,499 | −64,166,621 |

A lower supply path can still be inflationary. With these defaults, first-year burn would need to total 10,435,863 ICP for flat supply. There is no forecast of market price, sales, adoption, conversion timing or liquidity. All [864 sensitivity cases](scenarios.csv) are available.

## Prospective evidence

Enrollment begins January 1, 2027 at 00:00 UTC and ends March 30 at 06:40 UTC, exclusive. The [watch](watch.mjs) checks the existing Phase 9 observer and the independent Phase 11 source feed. Opening examples cannot qualify. A compatible open filing needs a known starting state and a valid early IC receipt before the decision and deadline. The optional source receipt must also match the proposal, filing, versions and target in time. Missing source evidence stays unknown. Input receipts establish what was available by a given time. They cannot prove alert delivery, completeness of the observer or the later outcome. The dashboard refreshes each minute while visible. There are no external notifications.

The public observer must have crossed the full follow-up window. Gaps, unresolved engine observations, inconsistent status or missing execution evidence withhold scoring. The [weekly publisher](../../.github/workflows/icp-impact65-reports.yml) uses the trial's existing request as a trigger and saves a separately verified snapshot at the actual observation time. It skips missed checkpoints rather than backdating a report. The dashboard reads directly from the Lab and observers, so it can be newer than [published snapshots](reports/). A later decision can reveal that an apparently timely input arrived late. The record is then excluded. Existing snapshots remain available.

The [Gen 2 integration](run.mjs) preserves prior decisions and adds proposal context plus the four exit horizons. Open packets require the proposal ID, both version hashes in `old` and `next`, and matching `facts.start` and `facts.target` in basis points. The separate historical path matches the archived limits and labels its output as simulation. No outcome enters the review prompt. The [live regression](../tests/impact65-live.mjs) checks all 190 public review cases through seven departments.

## Reproduction

From `governor/` with Node 24, run the following commands. The [workflow](../../.github/workflows/icp-impact65-verify.yml) pins the full build toolchain. Lean checks [12 implications](Bounds.lean) under stated assumptions. These are independent mathematical statements. They do not certify the implementation or predictive accuracy. The two executable implementations are compared on 949 inputs.

```sh
npm ci --ignore-scripts
make -f impact65/Makefile test65
node impact65/receipt.mjs live
node impact65/receipt.mjs verify build/65/current.json
```

For a full rebuild use Lean 4.19.0, Python with NumPy 2.3.5 and Zig 0.14.1 on PATH. The optional live exercise sends derived features of public cases only.

```sh
bash forecast63/deps.sh
make -f impact65/Makefile verify65
node gen51/fixtures.mjs
node tests/impact65-live.mjs
python3 tests/impact65-live.py --online
```
