# Phase 96 · When should the governor reverse a rollout forecast?

[Inspect a decision in the Lab](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?revise96) · [Study protocol](PROTOCOL.md) · [Locked forecasts](lock.json) · [Scores](report.json) · [Public ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**The historical replay cut false alarms from ten to two and kept all 13 later deployments above 50%. The candidate remains advisory.** September's estimated calibration gap increased from 15.29% to 22.93%, failing a required check. The eight corrections covered only three distinct release labels.

We designed the wording test after inspecting known outcomes, including five false alarms and one successful rollout. We then published the [protocol](https://github.com/adecker-web/icp-governance-lab/commit/20b844a9f30296bc4fd66ae8533184c5dd3b27c0), [locked predictions](https://github.com/adecker-web/icp-governance-lab/commit/34d3b9fec41dc0017060a4efb59da8a245a452bd) and [scored them](https://github.com/adecker-web/icp-governance-lab/commit/08652e4ee99303167185557323fbc8b1b4b1e1a8) in that order. New releases must test whether the result generalizes.

## A decision that changed

The original extracts for [144740](https://dashboard.internetcomputer.org/proposal/144740) and [144741](https://dashboard.internetcomputer.org/proposal/144741) read “enable feature flag” and “raise limit”. Phase 94 assigned both a 74.78% probability of rollout. Its raw context estimate alone would have missed the first. Phase 95 kept both above 50%.

In the earlier training sample, three distinct labels with explicit activation wording all deployed. Six other readable labels stayed inactive. The first proposal kept its 74.78% probability. For the second, the revised estimate was 18.69% and every single-label omission gave 21.36%. The final adjustment moved the estimate to 26.51%. Only the first release appeared on the tracked subnets in time.

| Proposals with no recorded rollout | Phase 95 | Phase 96 | Normalized variant label |
| --- | ---: | ---: | --- |
| 143907 | 67.48% | 26.51% | all in one node |
| 144028 | 68.63% | 26.51% | all in one node |
| 144119, 144198 | 64.08% | 22.83% | all in one |
| 144318 | 59.02% | 24.13% | all in one |
| 144741, 144831, 144949 | 68.63% | 26.51% | raised heap limits |

This corrects all [five targeted cases](diagnostics.json). The other two false alarms, [144832](https://dashboard.internetcomputer.org/proposal/144832) and [144946](https://dashboard.internetcomputer.org/proposal/144946), were base releases. The rule kept Phase 94's probabilities of 81.39% and 73.30%, both higher than Phase 95's. Inactive means no arrival on the 47 tracked subnet records by the end of the 21st noon-to-noon window. The study cannot establish what happened elsewhere.

## Historical results

At the first 05:00 UTC check at least 48 hours after filing, 23 releases still had no recorded rollout. Two had already arrived. We retained all 25 filing forecasts and the other 502 daily forecasts. The selected day's forecast uses Phase 93's conditional timing estimate. The daily results include every release.

| Measure | September 2026 | October–December 2026 |
| --- | ---: | ---: |
| Releases / daily forecasts | 6 / 126 | 19 / 399 |
| Delayed / deployed later | 6 / 3 | 17 / 10 |
| False alarms, Phase 95 → 96 | 3 → 0 | 7 → 2 |
| Missed deployments, Phase 95 → 96 | 0 → 0 | 0 → 0 |
| Phase 93 delay Brier loss | 0.301527 | 0.246900 |
| Phase 94 raw context | 0.145472 | 0.214563 |
| Phase 94 with fallback | 0.258233 | 0.235739 |
| Phase 95 blend | 0.241532 | 0.226034 |
| Phase 95 final | 0.288210 | 0.230073 |
| Phase 96 before adjustment | 0.036003 | 0.105239 |
| **Phase 96 final** | **0.053307** | **0.115436** |
| Change vs. Phase 95 final | −81.50% | −49.83% |
| Five-bin calibration gap, Phase 95 → 96 | 15.29% → 22.93% | 16.58% → 11.83% |
| Daily loss change vs. Phase 94 | −11.66% | −5.70% |
| Daily loss change on active releases vs. Phase 94 | 0.00% | 0.00% |
| Daily loss change on inactive releases vs. Phase 94 | −67.13% | −38.18% |

Lower Brier loss means smaller squared probability errors. The calibration gap averages the absolute difference between forecast and observed rates in five equal-width bins, weighted by the number of forecasts in each bin. Six September cases give very little precision. Correctly classifying all six at 50% can still leave a gap between estimated probabilities and observed frequencies.

The fixed adjustment toward 50% increased squared error on all eight reversed cases. It introduced zero inversions and zero new ties across the 253 pairs when comparing the revision with the adjusted estimates. Omitting any single release kept the delay loss improvement over both final predecessors in both groups. We retained the locked adjustment and the failed calibration check.

## Evidence and limits

* [Training](data.mjs) starts with 52 earlier delayed releases. All outcome windows closed before the first evaluation filing. The [exclusions](audit.json) leave 12 variants with nine normalized labels. Within each wording group repeated labels share one vote equal to their average rollout rate. The [inputs](input.json) and [model](model.json) identify the examples. Training used no outcomes from the 25 evaluation releases.
* The [rule](model.mjs) reads the first listed change in the original Phase 87 extract. It distinguishes descriptions starting with “enable”, “activate” or “turn on” from other readable descriptions. A title is an imperfect proxy for intent. Base releases, unusable text, incomplete source or predecessor evidence, a target request, no close examples or fewer than three matching labels retain the final Phase 94 estimate.
* Give the starting probability two votes. In basis points the revision is `floor((2p + sum of label rates) / (2 + number of labels))`. Reverse only if the full estimate and every single-label omission are on the opposite side of 5,000 from the starting estimate. A tie counts as a rollout. Apply `floor((3q + 5000) / 4)` to accepted revisions. The omission range measures sensitivity to deleting one label. It carries no statistical coverage guarantee.
* In the [diagnostics](diagnose.mjs), excluding repairs leaves only two non-activation labels. All ten false alarms return. Combining the two wording groups misses three deployments. In 42 earlier chronological checks using only previously closed outcomes, the rule never reversed a forecast and all nine false alarms remained.
* A [post hoc check](labels.mjs) groups the corrected releases by repeated wording. Omitting all five all-in-one variants reduces the pooled delay loss improvement over Phase 95 from 59.54% to 44.16%. Omitting the three raised-limit variants instead gives 51.00%. Omitting both sets leaves 15 unchanged Phase 94 decisions. Any difference from Phase 95 on those 15 comes entirely from using Phase 94 as the starting model.

## Verification and next releases

The isolated [SSGI Training Lab](Lab.mo) at `w3wwo-daaaa-aaaeo-qabha-cai` fits the label rates and exposes two query methods. The [certificate](opening.json) and live read matched the [program and checkpoint](manifest.json). The Lab reproduced [all 23 decisions](validation.json) and passed 681 control cases. The [Python replay](score.py) checked 97 original filings, all 525 historical daily forecasts and the grouped scores against the same source archive. Outside replication remains open.

[Lean](Rules.lean) verifies the arithmetic bounds, cutoff preservation, monotonicity and reversal conditions. [Tests](../tests/revise96.mjs) cover 20,002 combinations of prior probability and usable wording group. These checks establish how the rule behaves. Future accuracy is still unknown.

The [first workflow run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53180493832) reproduced 525 daily forecasts and all 23 historical decisions. No releases were eligible at that point.

The [existing publisher](../../.github/workflows/icp-stall89.yml) uses the same first 20 eligible distinct releases filed from January 2, 2027 at 05:00 UTC. Each optional [table](forward.mjs) binds 432 possible evidence combinations to the original filing and Phase 95 record. A separate Python implementation reconstructs all 432 before publication. An absent or invalid extension leaves earlier forecasts intact. The [scorer](settle.mjs) requires publication before first forecast and first arrival, complete evidence and 420 mature daily windows. Missing records cannot be replaced or backfilled. A simulated run exercises the process in both directions. Live results are pending.

The frozen decoder, [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial), weekly forecasts and voting permissions are unchanged. No result automatically promotes the model. The next experiment should check evidence of competing or superseding base releases, while testing calibration on new release families.

## Reproduce

From `governor/` with the [Phase 88 prerequisites](../select88/), Node 24, Python 3.11 or later and Lean 4.19, run `bash revise96/verify.sh --offline`. Omit the flag for live Lab checks. Use `--inputs` to include restored registry and filing archives or `--full` to rebuild earlier stages and collect sources.

To inspect the prospective comparison with those archives, native decoder inputs and read access to the original GitHub Actions logs, run the following commands.

```sh
python3 stall89/native.py restore
python3 -S select88/next.py fetch
python3 -S intent92/fetch.py
python3 stall89/witness.py
node revise96/settle.mjs
```
