# Phase 100 · Learning from delayed results

[Interactive dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?bounded100) · [Protocol](PROTOCOL.md) · [Forecast commitments](lock.json) · [Scores](report.json) · [Training experiments](RESEARCH.md) · [Public comparison](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Keep Phase 100 advisory.** On 23 historical GuestOS releases, the new forecasts reduced deadline and next-day Brier loss relative to Phase 99. Equal weighting still had a small advantage on deadline loss. The model preserved all 23 initial deadline decisions, including two false alarms. It missed no deployments at that first check.

We published the [protocol](https://github.com/adecker-web/icp-governance-lab/commit/b1efeeb11d0b6491c8391b26f4eca49a542566d7) before fitting and the [policy](https://github.com/adecker-web/icp-governance-lab/commit/933609ecef9697c48bc96871b1f2cde93aeb2a67) before [scoring](https://github.com/adecker-web/icp-governance-lab/commit/00a6323f047527d77ff550e85bf7451e3cdcfb50). The outcomes had already been studied in earlier phases. This is a development replay.

## Forecasts and results

Of 25 historical filings, two versions reached a tracked subnet before the first eligible check. The 23 remaining releases contributed 94 checks. Each release has equal weight. The original 525 daily windows measure a different outcome.

The first forecast T is the first 05:00 UTC check at least 48 hours after filing. H is the original day-21 noon deadline. The model predicts first arrival on any of 47 tracked subnet records by H and within the next 24 hours. While still waiting it checks again after 6, 12, 24, 48 and 72 hours. An event precisely at a check counts in the upcoming interval. The deadline itself is included.

Lower scores are better. The curve score averages squared errors at hourly points from T through H, including releases that never arrive. The reference curve for Phase 99 is the smoothed timing component scaled by the initial deployment probability.

| Group | Method | By deadline | Next 24 hours | Arrival curve |
| --- | --- | ---: | ---: | ---: |
| September, 6 | Equal | **0.031168** | **0.100456** | 0.030689 |
| | Phase 99 | 0.032152 | 0.101601 | **0.030537** |
| | Phase 100 | 0.031246 | 0.100543 | 0.030680 |
| October–December, 17 | Equal | 0.066053 | 0.110665 | 0.094088 |
| | Phase 99 | 0.067454 | 0.112653 | 0.094325 |
| | Phase 100 | **0.066035** | **0.110383** | **0.094074** |
| All 23 | Equal | **0.056953** | 0.108002 | 0.077549 |
| | Phase 99 | 0.058245 | 0.109770 | 0.077685 |
| | Phase 100 | 0.056960 | **0.107816** | **0.077536** |

Compared with Phase 99, deadline loss fell 2.21% and next-day loss fell 1.78%. Compared with equal weights, deadline loss increased 0.012% and next-day loss fell 0.172%. The earlier [Phase 99 exploratory path rule](../adaptive99/paths.json) was slightly better on both questions at 0.056958 and 0.107804. The unconstrained Phase 100 estimates scored 0.059595 and 0.109592. Limiting the changes mattered more than speeding up the feedback.

| Conditional timing method | Hits out of 13 | Mean width, hours | Median absolute error, hours | Interval score, hours |
| --- | ---: | ---: | ---: | ---: |
| Phase 99 | 12 | 25.13 | **1.30** | 28.19 |
| Phase 100 fixed central 80% | 12 | 25.78 | 1.46 | **28.01** |
| Phase 100 rolling calibration | 12 | 26.76 | 1.46 | 28.10 |

Proposal [144021](https://dashboard.internetcomputer.org/proposal/144021) reached a subnet after 33.92 hours. The rolling window ended at 32.18 hours. The score adds ten times the distance beyond the nearest endpoint to the window width. September missed the 80% coverage target with two hits in three, lost both probability comparisons against equal weighting and lost the curve comparison against Phase 99. October–December covered all ten arrivals but had a worse interval score than Phase 99. The sequential test also fell short.

## What the governor learned

1. **Delayed rewards.** The four [earlier estimates](../adaptive99/) share the initial deadline probability. The [learner](model.mjs) uses 129 checks from 42 of 52 earlier releases, with only closed history available at each training origin. Each target selects among 35 mixtures. Next-day feedback enters after the final 72-hour check plus 24 hours. Deadline feedback enters after H. Ties at T stay pending. A delayed result never changes an earlier forecast.
2. **A limit on extra error.** The [planner](policy.mjs) enumerates [possible histories](../adaptive99/paths.mjs) before seeing the outcome. There are ten without a related version and 41 with one. It checks 788 paths over the replay. Per target, settled excess plus reservations stays at or below 0.01 cumulative Brier loss relative to equal weights. Peak use was 0.006576 and 0.005516, with up to nine deadlines pending. Final excess was +0.000162 and −0.004272. The bound covers the specified outcome histories and scoring rule. It provides no guarantee of correct individual decisions.
3. **Arrival distributions.** The initial curve rescales the smoothed empirical distribution on each side of hour 24. Total deployment mass matches the deadline estimate, first-day mass matches the next-day estimate and the remaining probability belongs to no rollout by H.
4. **Rolling calibration.** The latest 20 completed arrivals supply a rank-based adjustment to the timing window. The training archive supplied 33 eligible arrival scores. The finite-sample rank is 17 of 20. Releases can be related and the forecasting policy adapts, so 80% is a target without an assumed coverage guarantee. [Related research](https://proceedings.mlr.press/v267/areces25a.html)
5. **Sequential evidence.** Take the first delayed release, then select only when T falls strictly after the previous selected H. For each selection let G be the combined improvement in both losses and A the largest absolute improvement or deterioration over the feasible paths fixed at T. At H multiply by `1 + G/(2A)`, using one if A is zero. Under the null of nonpositive conditional expected gain at each selected T, the expected multiplier is at most one. The multiplier lies between 0.5 and 1.5. This supports a single prospective review threshold of 20 at the 5% level under that null. The illustrative replay reached 1.685. Four selections could reach at most 5.0625. At least eight informative selections are necessary even in the best case. See [Choe and Ramdas](https://arxiv.org/abs/2110.00115) for broader sequential forecast comparisons.
6. **Verification.** [Lean proofs](Rules.lean) cover the arithmetic of reserves, settlement, cumulative loss, ordered curve segments, averaging and evidence factors. They assume the stated bounds. [Path tests](../tests/bounded100.mjs) and an [independent Python implementation](score.py) check the enumeration, timing, updates, scores and selected branches. This is internal replication. The proofs do not certify the underlying data or future accuracy.

## Deployment and comparison

The [isolated SSGI Training Lab](https://dashboard.internetcomputer.org/canister/upit2-gaaaa-aaaeo-qabja-cai) fits the initial loss tables on installation. It exposes only checkpoint and prediction queries. [Certified evidence](opening.json) binds the initial state to the [manifest](manifest.json). The Lab takes mature loss totals and recent calibration scores as query inputs. The local policy reconstructs the update history, searches feasible paths and computes the evidence process. No query mutates the model. The [live comparison](validation.json) matched 23 choices of weights and radius, 94 probability checks and the 23 initial curves and windows. The Lab also matched 93 controls.

The [first workflow run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53193992913) passed with zero eligible filings. The [publisher](forward.mjs) commits the policy and all possible Phase 99 input routes to each original filing. Earlier outcomes determine which forecast the rule produces. Development feedback and reservations reset before the first eligible release on or after January 2, 2027 at 05:00 UTC. The [scorer](settle.mjs) requires 20 on-time public records, complete evidence and 420 mature daily windows. No replacements or backfills are permitted. The [separate studies](RESEARCH.md) have no effect on the live comparison.

The [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial), weekly comparison, original forecasts, frozen language decoder, voting and execution permissions are unchanged.

## Reproduction

From `governor/`, use the [Phase 88 prerequisites](../select88/), Node 24, Python 3.11 or later and Lean 4.19. Run `bash bounded100/verify.sh --offline` with local dependencies or omit the flag for live Lab checks. Use `--inputs` to reconstruct the upstream inputs from restored proposal and registry archives. Use `--full` to include earlier stages and data collection.

With restored archives, decoder inputs and GitHub Actions read access, check the prospective comparison with the following commands.

```sh
python3 stall89/native.py restore
python3 -S select88/next.py fetch
python3 -S intent92/fetch.py
python3 stall89/witness.py
node bounded100/settle.mjs
```
