# Phase 109 · Which forecasts deserve a second look?

[Try the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?recall109) · [Training Lab](https://dashboard.internetcomputer.org/canister/vqaan-fyaaa-aaaeo-qabnq-cai) · [Forecast ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Keep the current forecaster.** Requiring a majority to request review missed every historical false alarm. Every review it requested concerned a correct prediction. On #144021, a single specialist warned at both scheduled checks. A second experiment asks whether listening to that disagreement and remembering earlier mistakes could help.

We published the [design](https://github.com/adecker-web/icp-governance-lab/commit/3058bcb548fe79f0fb8894565bc8afebf0ae4d04) before fitting and the [rules and 50 predictions](https://github.com/adecker-web/icp-governance-lab/commit/0b2e5489b8406f39dc0a46e4f2d486e0b5aeb12f) before scoring. Previous phases had already exposed the outcomes of these 23 releases. All historical results here are development evidence.

## What the Lab learned

[Protocol](PROTOCOL.md) · [Data](input.json) · [Selection](model.mjs) · [Fitted teams](lock.json) · [Results](report.json)

We ask whether the release will have its first tracked deployment strictly before the end of the next 24 hours. There are two scheduled checks per release, at the start and six hours later. These windows overlap. Four additional event updates are available for inspection and carry no extra weight.

* Use 52 older releases. Each training example must have passed its full day-21 deadline before the origin being tested. Match the description category and retain cases still waiting at the same elapsed time.
* Rank four ways to find similar releases using component counts, commit counts, the frozen language score and keyword counts. Create three more by pairing the best three. Include ties at the fifth neighbor and use the smoothed rate `(arrivals + 1) / (neighbors + 2)`.
* Compare each specialist with the pooled category estimate. Remove its biggest single advantage before selecting up to two. At the start, components and keywords qualified. Six hours later, only components qualified. None of the pairs survived. The category estimate always participates.
* An adviser needs four examples. It warns if at least one quarter of the neighborhood still contradicts the original call after removing one contrary example. A strict majority triggers a review flag and a separate probability estimate with 75% weight on Phase 108. Preserve the rollout floor and day-21 ceiling. Missing evidence triggers a request without an adjustment.

**Locked result.** Five false alarms came from #144021 twice, #144468 once and #144832 twice. Neither model missed a deployment. No forecast crossed the 50% decision threshold. Mean squared probability error (Brier loss, lower is better) rose from 0.089407 to 0.090096. The rule failed the cost, detection, probability, later-period and two omission checks. Removing one training release at a time and refitting all 52 ways found zero or one error and cost 5.5 to 7 units. No result can promote a model automatically.

## Exploring disagreement and past mistakes

[Analysis](challenge.mjs) · [Review decisions and sensitivity tests](challenge.json) · [Independent check](../tests/recall109-challenge.py)

A minority warning includes an even split. A remembered mistake must be a **different release** whose outcome window closed strictly before the current check. Require the same category, step and forecast direction and a component count within 25% of the larger count. This combines earlier error replay with the warning that the majority overruled on #144021. We chose the combination after seeing the results.

| Review rule | Errors flagged out of 5 | Correct calls flagged out of 41 | Reviews out of 46 | Best possible cost |
|---|---:|---:|---:|---:|
| No review | 0 | 0 | 0 | 5.00 |
| Locked majority | 0 | 5 | 5 | 6.25 |
| Any warning | 2 | 8 | 10 | 5.50 |
| Minority warning | 2 | 3 | 5 | 4.25 |
| Past error | 3 | 4 | 7 | 3.75 |
| Minority warning or past error | 5 | 6 | 11 | 2.75 |

One error costs one unit. The table prices a review at 0.25 and assumes every flagged error is corrected without introducing new mistakes. We measured flags only. At that price the combined rule must correct 55% of flagged mistakes on average to break even, assuming no harm. At 0.50 even perfect review costs 5.50. The dashboard lets you vary the price.

The combined rule sent seven distinct releases to review. Hiding #144021 from memory reduces detection to three. Delaying feedback by 28 days reduces it to four. A 10% similarity tolerance finds two. Pairing every training omission with every withheld memory source produced 1,196 tests with the same 46 targets and fixed Phase 108 estimates. Detection ranged from one to five, reviews from two to 18 and cost from 2 to 7.50. Cost beat five in 1,148 tests. These tests reuse the same releases and cannot estimate future performance.

**Simulated evidence loss.** Masking the related rollout on #144830 lowers the initial Phase 108 estimate from 60.12% to 42.25%. The adjusted estimate of 43.59% would still miss the recorded deployment. This tests how a missing observation changes a decision. It cannot establish what would happen on another network.

## Offline language model experiment

[Feature extraction](features.py) · [Local learning](adapt.py) · [Estimates and omissions](adapt.json)

We restored the frozen Gen 2 decoder, matched its archived scores and extracted 576 normalized features per release from the final scale sensitivities of the yes/no score difference. We trained separate ridge regressions on 52 initial and 42 six-hour examples. Blending the readout into Phase 108 produced Brier loss 0.093954, versus 0.094121 for blending the category rate alone.

We also learned corrections from settled Phase 108 errors, separately for each step and category. Each update used only past outcomes already available at that check. Recursive least squares agreed with a separate direct solve. Its loss of 0.091975 narrowly beat a plain offset at 0.092005. Both trailed Phase 108 at 0.089407. Omitting each of 23 memory sources in turn never reversed that conclusion. The deployed language model is unchanged.

## Verification and the next 20 releases

[Lean proofs](Rules.lean) cover the removal threshold in a fixed neighborhood, majority, pruning inequality, bounds and a maximum adjustment of 25 percentage points. They establish no accuracy guarantee. The [Python replay](replay.py) independently reconstructs the teams, predictions, scores and refits. [Wasm tests](../tests/recall109-wasi.sh) exercise the Motoko implementation. The [query-only Lab](Lab.mo) matched 50 records in both orders and 398 additional inputs. Local checks rejected 2,038 altered records and the previous Lab's certificate. The [saved evidence](opening.json) binds the module and the checkpoint.

Only the frozen majority rule joins the [read-only comparison](../../.github/workflows/icp-stall89.yml). Its [publication and monitoring steps](https://github.com/adecker-web/icp-governance-lab/actions/runs/53223867673) ran successfully. Eligibility begins January 2, 2027 at 05:00 UTC. [Settlement](settle.mjs) requires all 20 timely commitments, the original complete filings and 420 daily windows. The monitor is provisional. Missing extensions remain visible. Prior forecasts, the 90-day trial and voting permissions stay unchanged.

The next test should specify the combined rule, review budget, reviewer behavior and scoring before seeing new outcomes. Record harmful overrides as well as successful corrections.

## Reproduction

Use the [project prerequisites](../bounded100/README.md#reproduction), Node 24, Python 3.11 or newer, NumPy (tested with 2.3.5), Lean 4.19 and the pinned Motoko toolchain. Run from `governor/`.

```sh
npm ci --ignore-scripts
bash recall109/verify.sh
python3 tests/recall109-challenge.py
```

Add `--inputs` to both checks to rebuild evidence from the restored Phase 78 registry and Phase 87 filings. Add `--live` to the shell script to check the deployed model. Publication tests use disposable local repositories. For prospective scoring follow the [ledger setup](../bounded100/README.md#reproduction) through the witness step, then run `node recall109/settle.mjs`.

To regenerate the decoder features from the [original model](../specialist/README.md#public-deployments-and-reproducibility), follow the [native setup](../timing107/EXPERIMENTS.md#reproduce-the-optional-native-test), then run the following in `governor/`.

```sh
python3 specialist/pack.py
python3 stall89/native.py restore
python3 stall89/native.py archive
cmp build/89/scores.json stall89/scores.json
python3 recall109/features.py
python3 recall109/adapt.py
cmp build/109/adapt.json recall109/adapt.json
```
