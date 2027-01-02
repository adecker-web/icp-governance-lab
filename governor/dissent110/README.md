# Phase 110 · Learning from disagreement

[Interactive dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?dissent110) · [Isolated Lab](https://dashboard.internetcomputer.org/canister/vfhra-eqaaa-aaaeo-qaboa-cai) · [Read-only ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Keep Phase 110 in testing.** One forecast moved from a false alarm to a correct call. No correct decision became wrong. The advantage depended on a small number of earlier releases. No language-model weights, existing forecasts or voting permissions changed.

[Protocol published before fitting](https://github.com/adecker-web/icp-governance-lab/commit/d667c36216ae2f3088655403f4b0007b261db863) · [Model and predictions frozen before scoring](https://github.com/adecker-web/icp-governance-lab/commit/47649fb008b26eba0bb6a3f49a99b29e23bfcaa9) · [Full results](report.json)

## Where the forecast changed

We forecast whether a release will reach its first tracked deployment strictly before the next 24 hours end. The start and six-hour checks overlap. Each of the 23 releases has equal weight. The four extra event updates are available for inspection and carry no separate weight. All outcomes were known from earlier phases, including the failure of majority review. This is a historical development study.

The initial forecast for **#144832** was 64.57%. Phase 110 found three comparable checks with similar probabilities. All three windows had closed before that forecast.

| Earlier release | Phase 108 estimate | Deployed in its window? |
|---|---:|---|
| #144021 | 70.78% | No |
| #144316 | 62.88% | Yes |
| #144468 | 69.86% | No |

With two observations of prior weight and one observed deployment in three matches, the estimate is `(2 × 0.6457 + 1) / 5 = 0.45828`. Truncating to whole basis points gives **45.82%**. Two distinct mistakes out of three and a memory estimate below 50% allowed the reversal. The registry showed no deployment in the target window. Six hours later the evidence was weaker. Phase 110 retained 63.22% and that check remained a false alarm.

Withholding either #144021 or #144468 raises the initial estimate to 57.28% and loses the correction. Withholding the correct example instead gives 39.57% after the movement cap. The dashboard lets you try all eight combinations locally.

## Results

Brier loss is the mean squared probability error. Lower is better. Fixes and harms refer to changes in binary predictions compared with Phase 108.

| Method | Brier loss | False alarms | Misses | Fixes | Harms |
|---|---:|---:|---:|---:|---:|
| Phase 108 reference | 0.089407 | 5 | 0 | 0 | 0 |
| Phase 109 majority | 0.090096 | 5 | 0 | 0 | 0 |
| Specialist only | 0.083142 | 5 | 0 | 0 | 0 |
| Memory only | 0.084100 | 4 | 0 | 1 | 0 |
| Both, fixed half weight on the specialist | 0.078588 | 4 | 0 | 1 | 0 |
| **Phase 110, learned weight** | **0.077636** | **4** | **0** | **1** | **0** |
| Require reversal to survive every one-release memory omission | 0.082135 | 5 | 0 | 0 | 0 |
| Reverse every flagged call without safeguards | 0.120372 | 0 | 6 | 5 | 6 |

Phase 110 reduced loss by **13.17%** against Phase 108 and 13.83% against Phase 109. Four probabilities improved, four worsened and 38 were unchanged. All eight adjustments lowered the forecast. There were no baseline misses in this sample, so real-world improvements in the opposite direction remain untested. The gain from learning the specialist weight was small relative to using fixed half weight.

The review trigger flagged all five errors and six correct calls across seven releases. A flag is a diagnostic. No actual human review took place. Perfect review with no harm would cost 1.10, 2.75 or 5.50 error units at a cost of 0.10, 0.25 or 0.50 per flag. These hypothetical costs are separate from the measured four remaining errors.

## What the Lab learns

[Model](model.mjs) · [Motoko](Learn.mo) · [Archive](input.json) · [Scoring](grade.mjs)

1. Rebuild the Phase 109 teams from 52 older releases. Preserve the pooled category estimate. The initial team also uses component and keyword specialists. The six-hour team adds the component specialist alone.
2. A minority includes ties. A local warning proposes a change only when its estimate differs from the pooled category estimate in the direction against the current call. Its weight is `(helpful + 1) / (trials + 2)` using earlier directional minority warnings by that specialist at the same step, in the same category and on the same side of 50%. A warning helps when its direction agrees with the eventual outcome. On #144021, two warnings reduced confidence without changing the call. Later keyword warnings on correct forecasts reduced that specialist's weight from one half to one third and then one quarter.
3. For memory, start with the same category, scheduled step and forecast side. Match component counts within 25% of the larger count. Any prior error here can trigger a flag. To adjust, keep **all** matches within ten probability points, including correct forecasts. Require two matches and at least one error. Use two prior observations at the original probability and move only against the original call.
4. Take the larger movement to avoid adding overlapping evidence. Respect the Phase 106 ceiling, Phase 108 floor and 25-point cap. A reversal requires a strict majority of close matches to have been mistakes, at least two mistakes and an independent crossing by the memory calculation itself. Otherwise stop on the original side of 50%. Missing evidence and event-only updates retain the reference probability.

Every lesson has its own release ID and closing time. The [query](source.mjs) contains no outcome. The model ignores the entire current release and any window ending at or after the forecast time. The 46-check archive is fixed for the next 20 releases. It is stored separately from the frozen language model.

## Where the method failed

[Stress code](stress.mjs) · [Detailed sensitivity results](stress.json) · [Independent check](../tests/dissent110-stress.py)

* Withhold each of the 23 memory sources while keeping every target. Loss remained lower in all 23 runs. Only 21 retained the fix. The declared one-deletion requirement failed.
* Refit the specialists without one of the older 52 releases, holding the Phase 108 reference fixed. All 52 retained the correction. Without #139403 different specialists qualified and 15 probabilities changed. Loss rose to 0.091388, above the reference. We counted this as an additional reason to withhold promotion.
* Remove #144021 from both scoring and memory. Phase 110 scored 0.068624 against 0.068247 for Phase 108. This post-score influence check isolates the importance of that release as both an example and a target.
* Earlier and later historical periods each improved, as did both connected release families. Tightening the probability gap to five points or delaying feedback by 28 days lost the fix.
* Pair every training omission with every memory omission. Of 1,196 combinations, 1,165 reduced loss, 1,092 retained the correction and 1,067 achieved both. None introduced a new binary error. The initial #144832 estimate ranged from 39.57% to 57.28%. These are dependent sensitivity tests. They do not measure a probability of future success.

## Verification and prospective comparison

[Lean](Rules.lean) verifies the reversal condition, movement bounds, unchanged zero adjustment, the specialist weight bound and the timestamp exclusion inequality. It makes no prediction guarantee. [Tests](../tests/dissent110.mjs) exercise 330,000 guard inputs and remove or change unavailable labels. [Python](replay.py) independently reconstructs the archive, decisions, rational scores and omission checks. Motoko under Wasm reproduced the serialized checkpoint. The [live Lab](Lab.mo) matched all 50 records in two orders and 402 additional inputs. The local checker rejected 2,000 altered records and the older Lab certificate.

The [publication run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53226797140) passed preparation, publication and monitoring. Eligibility starts January 2, 2027 at 05:00 UTC. Each optional [commitment](forward.mjs) binds the proposal, earlier record, code, memory, checkpoint and Lab. Missing Phase 110 data cannot block older forecasts. The [monitor](watch.mjs) is provisional. [Settlement](settle.mjs) requires 20 timely commitments, the original filings and all 420 daily windows. The 90-day trial remains separate. The Lab exposes two queries, no update or voting method, and no automatic promotion.

## Reproduction

Use the [project prerequisites](../bounded100/README.md#reproduction), Node 24, Python 3.11 or later, Lean 4.19 and the pinned Motoko toolchain. From `governor/` run

```sh
npm ci --ignore-scripts
bash dissent110/verify.sh
```

Add `--inputs` to check the restored Phase 78 registry and Phase 87 filings. Add `--live` to recheck the deployed Lab. The publication tests use temporary local Git repositories. To check prospective status, follow the [ledger setup](../bounded100/README.md#reproduction) through the witness step and run `node dissent110/settle.mjs`.
