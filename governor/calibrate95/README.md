# Phase 95 · Can context correct a false alarm?

[Inspect each forecast](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?calibrate95) · [Protocol](PROTOCOL.md) · [Frozen forecasts](lock.json) · [Scores](report.json) · [Public comparison](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Phase 95 failed the promotion tests in both historical groups.** It used context in all eight cases where Phase 94 deferred. It reduced average probability error on those eight cases in each group, but every forecast still exceeded 50%. That produced ten false alarms and zero missed deployments across 23 delayed releases. Always predicting a rollout would give the same decisions at this cutoff.

## How the forecasts changed

At the first 05:00 UTC forecast at least 48 hours after filing, the model estimates whether a release still unseen on the 47 tracked subnet records will arrive by the end of the 21st daily window. Two releases arrived before that check. The model keeps all 25 filing forecasts and 502 of 525 daily windows unchanged. For the 23 checks it multiplies the new probability by Phase 93's conditional timing estimate to forecast the corresponding noon-to-noon window.

The [protocol](https://github.com/adecker-web/icp-governance-lab/commit/1cbe28e39123079bbf7772be14dbf5a028add227) and [prediction lock](https://github.com/adecker-web/icp-governance-lab/commit/a679bf3816b48e0357b40c1ecbb47d759165c21c) precede the [published scores](https://github.com/adecker-web/icp-governance-lab/commit/6cb0b09997dd2d9be8fa7ef19207194300c99e11). The outcomes were already known from earlier studies. These are historical development results.

| Measure | September 2026 | October–December 2026 |
| --- | ---: | ---: |
| Releases / daily forecasts | 6 / 126 | 19 / 399 |
| Delayed / later deployed | 6 / 3 | 17 / 10 |
| Full deferrals, Phase 94 → 95 | 2 → 0 | 6 → 0 |
| Phase 93 delay Brier loss | 0.301527 | 0.246900 |
| Raw Phase 94 context | 0.145472 | 0.214563 |
| Phase 94 with fallback | 0.258233 | 0.235739 |
| Phase 95 blend before correction | 0.241532 | 0.226034 |
| **Phase 95 after correction** | **0.288210** | **0.230073** |
| Delay loss change vs. Phase 94 | +11.61% | −2.40% |
| Five-bin calibration gap, Phase 94 → 95 | 30.24% → 15.29% | 19.59% → 16.58% |
| Loss change on earlier deferrals | −17.17% | −9.71% |
| Daily loss change on all releases | −0.72% | +0.98% |
| Daily loss change on active releases | +0.09% | +3.87% |
| Daily loss change on inactive releases | −4.58% | −15.48% |
| False alarms, Phase 94 → 95 | 3 → 3 | 7 → 7 |
| Missed starts, Phase 94 → 95 | 0 → 0 | 0 → 0 |

Lower Brier loss means smaller squared probability errors. Relative changes use unrounded losses. The calibration gap compares forecast and observed rates in five probability bins weighted by their counts. It can improve even when the model ranks releases less accurately. Inactive means no recorded arrival within the tracked panel and time window. Days from one release share evidence.

## Why five false alarms survived

On six releases, the prior was 74.78% and raw context was below 50%. The raw estimate correctly identified five inactive releases. It also put [proposal 144740](https://dashboard.internetcomputer.org/proposal/144740) at 49.54% even though it deployed. These six cases were among the eight earlier deferrals. The other two were 144318 with sparse support and 144830 with a sensitivity range spanning 50%.

The [post-scoring analysis](thresholds.py) held each release's evidence, earlier errors and correction rule fixed. It tested all 10,000 integer starting weights from 0 through 9,999 basis points, recalculating the correction each time. The model reduces the weight when examples are scarce or the estimate is sensitive to omitting one example.

| Proposal | Outcome | Raw context | Weight needed to drop below 50% before correction | Maximum allowed weight | Lowest final forecast over all starting weights |
| --- | --- | ---: | ---: | ---: | ---: |
| 143907 | Inactive | 48.07% | 92.78% | 74.05% | 57.60% |
| 144028, 144741, 144831, 144949 | Inactive | 45.91% | 85.84% | 73.82% | 57.87% |
| 144740 | Deployed | 49.54% | 98.18% | 73.95% | 57.31% |

[All 60,000 checks](thresholds.json) stayed above the cutoff. Changing the initial trust weight alone cannot fix those five errors under the frozen rule. Four proposals had identical calibration inputs. The sweep measures sensitivity on six known releases and provides no additional independent observations.

The [diagnostics](diagnostics.json) also isolate the correction for earlier overconfidence or underconfidence. Adding it to the blend improved just 6 of 23 individual delay forecasts, including only 1 of the 13 that deployed. In September the blend ranked active releases above inactive releases in all 9 pairs. The correction reduced that to 1. In October–December the count fell from 59 of 70 to 42. Omitting either 144832 or 144946 reverses the later group's gain over Phase 94. No single omission reverses September's loss.

A follow-up should test whether additional evidence can distinguish competing releases and whether calibration can preserve their ordering. Keep the blend as a separate control. The raw context forecast alone missed one start and the blend left all ten false alarms.

## Training and verification

* [Chronological training](data.mjs) rebuilt the Phase 93 prior and Phase 94 contextual estimate for each earlier delayed release using only outcomes closed strictly before its decision. Ten of 52 cases lacked eight closed examples. One lacked sufficient evidence. The [41 remaining cases](folds.json) included eight inactive releases. None of the 25 evaluation releases entered training.
* The isolated [SSGI Training Lab](Lab.mo) at `wsv5s-viaaa-aaaeo-qabgq-cai` fits a [calibration model](Learn.mo) from those errors. Its only public methods are queries. It leaves the Gen 2 decoder weights and the 90-day observer unchanged. Missing source evidence, an unknown predecessor, unverified or conflicting explicit targets, zero close support or zero comparable error weight retain the prior. Disagreement alone allows a blend. No historical check had an explicit target request.
* The [saved certificate](opening.json) and a fresh live read matched the [rebuilt program and checkpoint](manifest.json). The deployed Lab reproduced [all 23 checks](validation.json) and matched 227 control inputs. A separate [Python implementation](score.py) rebuilt the training examples and forecasts, then checked the grouped errors against the saved outcomes. Both use the same archives. Independent outside replication remains open.
* [Lean](Rules.lean) proves the probability bounds, fallback conditions, correction cap, weight monotonicity and exact cutoff inequality for the integer blend. The exhaustive sweep covers the additional signed correction on the six disagreements. [Tests](../tests/calibrate95.mjs) check 13,824 boundary combinations and flip each training outcome in turn to check that it cannot affect earlier predictions. These checks establish arithmetic properties and reproducibility. Predictive value requires new outcomes.

## Public comparison

The [publisher](../../.github/workflows/icp-stall89.yml) uses the same first 20 eligible distinct releases filed from January 2, 2027 at 05:00 UTC. Each optional [Phase 95 table](forward.mjs) binds 432 possible evidence combinations to the Phase 94 record before first forecast and first arrival. The publisher preserves prior forecasts if the extension is unavailable. No missing record may be replaced or backfilled. The [scorer](settle.mjs) requires all 420 mature daily windows, publication evidence, earlier tables and source checks. A simulated 420-window test verifies the procedure. Live results remain pending. No score can grant promotion or voting authority.

From `governor/` with the [Phase 88 prerequisites](../select88/), Python 3.11 or newer and Lean 4.19, run `bash calibrate95/verify.sh --offline`. Omit the flag to check the live Lab. Use `--inputs` with the restored filing and registry archives to check the source evidence against saved fingerprints. Use `--full` for earlier reconstruction and source collection.

With those archives, the native decoder inputs and GitHub CLI read access to the original Actions logs, inspect the public comparison using the following commands.

```sh
python3 stall89/native.py restore
python3 -S select88/next.py fetch
python3 -S intent92/fetch.py
python3 stall89/witness.py
node calibrate95/settle.mjs
```

The [90-day trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) and the January 1–8 weekly forecasts remain separate. Prospective validation, independent replication and a supervised advisory pilot remain open.
