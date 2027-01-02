# Phase 108 · Reading a rollout in progress

[Interactive replay](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?mix108) · [SSGI Training Lab](https://dashboard.internetcomputer.org/canister/vxbgz-iaaaa-aaaeo-qabna-cai) · [Scores](report.json) · [Read-only ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Decision** — keep the new forecast in the comparison. In a historical replay of 23 delayed GuestOS releases, Phase 108 reduced next-day Brier loss 15.94% against the Phase 105 schedule and 13.13% against Phase 107. It corrected two false alarms and retained all 21 positive calls. A simpler average with the same safeguard scored slightly better.

We already knew the outcomes and inspected the mistakes before designing the [protocol](PROTOCOL.md). We froze the policy and forecast records locally before scoring. The [public snapshot](https://github.com/adecker-web/icp-governance-lab/commit/9ae3ce78f46c1ee30a230324a4c1f6d3e11ceca7) followed local scoring. The 46 checks overlap in time and cover only two connected groups of releases. This is development evidence. No model is promoted.

## A case that changed the design

For [#144830](https://dashboard.internetcomputer.org/proposal/144830), three tracked subnets had an earlier matching variant and 35 had its predecessor. Eight had no usable revision and one had a different revision. The local estimate of deployment within 24 hours was 42.25%. With both related versions present, the rule kept the 60.12% scheduled estimate. The release deployed 7 hours 28 minutes after the check.

The safeguard applied to just that release, at both scheduled checks. It changed one binary decision. The only similar training case, #141648, took 26h 50m 51s. Its conditional first-day estimate using older history alone was 87.50% assuming eventual arrival. We have no corresponding scheduled counterfactual for that training example. Refitting without it gave 0.093840 loss, five false alarms and zero misses. Both versions being present is weak evidence by itself.

For [#144740](https://dashboard.internetcomputer.org/proposal/144740) and [#144948](https://dashboard.internetcomputer.org/proposal/144948), only one of the two related versions was present. The initial forecasts fell from 59.63% to 42.25% and from 54.16% to 38.46%. Both arrived after 24 hours and before 30 hours, so both updated forecasts six hours later were also correct.

## What the Lab learns

1. [Reconstruct the evidence](source.mjs) from earlier filings and the last observed revision of each of 47 tracked subnets strictly before the delayed origin. Retain only versions associated with the same normalized activation label and the correct predecessor for the safeguard. Unavailable revisions cannot establish a match.
2. Reuse the 52 historical training releases. Forty-two deployed by the deadline. Compare the number of changed components and sorted counts of subnets per version, including a bin for missing revisions. Three timing estimates use total variation with 7, 6 or 8 neighbors. The fourth uses one-dimensional Wasserstein distance over the group sizes seen by individual subnets and 7 neighbors. Include all ties. Version identifiers do not enter these distances.
3. [Fit](Learn.mo) timing conditional on deployment using earlier histories whose **entire deadline** has elapsed, with at least eight earlier arrivals. Retain the [Phase 107 timing kernels](../timing107/README.md#timing-and-competing-releases). Each estimate gets one unit plus one for every competitor with higher cumulative squared error. At hour zero, 32 eligible training examples gave weights 3, 1, 4, 2 in the order above. At hour six, 25 gave 1, 3, 4, 2.
4. Keep the Phase 106 day-21 estimate at every check. Average the four basis-point estimates and round down. If both related versions are active, apply the scheduled probability as a floor, capped by the day-21 estimate. With no component count or wholly missing subnet evidence, use the capped schedule.

The target is the first tracked deployment strictly before the end of the next 24 hours from a scheduled check. The original day-21 deadline is inclusive. Extra event checks keep the latest scheduled target time. They do not receive extra weight. Two subjects had already deployed at the delayed origin and retain the original handling.

## Historical comparison

Each of 23 releases contributes equally, with one initial check and one six hours later. The four additional event records on #144832 bring the total to 50 saved forecasts. False alarms and misses count checks at a 50% threshold. Lower Brier loss is better.

| Method | Next-day loss | False alarms | Misses |
|---|---:|---:|---:|
| Phase 105 schedule | 0.106366 | 7 | 0 |
| Phase 107 | 0.102920 | 7 | 0 |
| 7 neighbors | 0.095574 | 5 | 1 |
| 6 neighbors | 0.092105 | 5 | 1 |
| 8 neighbors | 0.094615 | 5 | 1 |
| Transport | 0.092621 | 5 | 1 |
| Equal weights | 0.093633 | 5 | 1 |
| Learned weights | 0.093878 | 5 | 1 |
| Equal weights with safeguard | **0.089209** | 5 | 0 |
| Phase 108 with safeguard | 0.089407 | 5 | 0 |

Loss fell 6.32% on the six September releases and 19.66% on the other 17. Removing any one release left a gain of 12.98% to 24.43% against the schedule. Removing either connected group left gains of 14.32% and 17.43%. These are sensitivity checks on the same examples. The remaining errors came from #144021 twice, #144468 once and #144832 twice.

## Offline experiments after scoring

[Replay code](rehearsal.mjs) · [All decisions, simulations and sensitivity checks](rehearsal.json)

A separate replay reads a previous label only after its forecast window closes. No current label enters a decision. It uses the original locked forecasts as inputs. It makes no writes to the live model or ledger.

| Experiment | Next-day loss | Interpretation |
|---|---:|---|
| Update expert ranks on closed cases at the same check time | 0.089481 | Slight regression |
| Retain the two best ranks including ties, then average | 0.089618 | Reduced the active set on 38 checks |
| Correct the estimate by the average past residual in the same category and check time, with eight zero residuals for shrinkage | 0.092005 | Larger regression |

All three retained five false alarms and zero misses. These are small forecasting experiments. They do not retrain the language model, replace backpropagation, grow neural connections or cross model weights. The comparison with fixed and equal weights is important because extra adaptation can hurt.

**Selective review.** All four local estimates agreed on the wrong side of the threshold on all five remaining errors. A review flag leaves the underlying forecast scored. We have no measurement of how often an independent reviewer could correct it.

| Trigger | Checks flagged | Errors flagged | Correct checks flagged | Errors left |
|---|---:|---:|---:|---:|
| Schedule or any local estimate disagrees with Phase 108 | 3 | 0 | 3 | 5 |
| Within 10 percentage points of 50% | 2 | 0 | 2 | 5 |
| Similar past error | 7 | 3 | 4 | 2 |
| Similar past error with #144021 hidden from memory | 2 | 1 | 1 | 4 |

A similar error must have the same category, scheduled step and forecast side, with component counts differing by at most 25% of the larger count. The final row removes access to a past example while retaining every test outcome. A 10% tolerance flags nothing, 20% flags five checks including two errors and 40% flags 13 including three errors. With a perfect reviewer and equally costly errors, seven reviews could save at most three mistakes. A review would need to cost less than 3/7 of an error for that rule to pay off here. Validate the trigger on new releases before considering any change.

**Simulation.** Across three variants and two scheduled checks, try every split of 38 subnets between the two related versions, holding the remaining nine and the original schedule fixed. For each of these 234 inputs, also mask the variant relationship while preserving group sizes. At origin the relationship changes the call for 37 of 39 splits per release. Six hours later it changes none. On #144830 the move from zero to one matching subnet changes the initial estimate from 42.25% to 60.12%. A single erroneous attribution could matter. These are sensitivity tests with no counterfactual outcomes.

**Research context.** Relevant precedents include [sleep-inspired replay](https://arxiv.org/abs/2606.08447), [selective prediction](https://proceedings.mlr.press/v97/geifman19a.html), [world models](https://arxiv.org/abs/2301.04104), [local learning](https://arxiv.org/abs/2501.09238), [dynamic sparsity](https://proceedings.mlr.press/v119/evci20a.html) and [evolutionary merging](https://arxiv.org/abs/2403.13187). Their results do not establish benefits for ICP governance.

## Separate language model experiment

[Readout code](head.cpp) · [Stress test](head.mjs) · [Results](adapter.json)

We compiled the original and [compact adapter](../timing107/EXPERIMENTS.md#language-model) as standalone Wasm modules. They receive native decoder features and candidate logits on the original token prefixes. Coefficients fall from 8,655 to 6,924. Module sizes are 42,004 and 28,182 bytes with this build, including layout differences. The full decoder remains unchanged. We have no measured end-to-end speedup.

On 85 fitting examples, 13 variations and 75 archived descriptions, the two heads reproduced all 519 native field decisions and stored integer margins. Agreement measures compatibility only. To test near ties, we moved the winning logit to the last representable win and first representable loss for the original head. Of 1,038 artificial boundary inputs, 497 changed the winner between heads. A zero quantized margin flagged all 1,038 artificial inputs and 8 of the 519 ordinary fields. This does not establish a general safeguard or a real-world error rate. Keep the original reviewer.

## Verification and the next 20 releases

The [Lean proofs](Rules.lean) cover kernel and mixture bounds, the floor under both probability limits, and tie handling. They establish arithmetic properties under explicit assumptions. The [independent Python replay](replay.py) reconstructs evidence, neighbor distances, weights, all records and scores with rational arithmetic. [Wasm tests](../tests/mix108-wasi.sh) exercise the Motoko implementation. The [query-only Lab](Lab.mo) matched all 50 historical predictions in two orders and 237 control inputs. Local verification rejected 1,358 altered records. [Certified evidence](opening.json) binds the module and the forecast checkpoint.

The [publication run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53220860297) passed both [Phase 108 workflow steps](../../.github/workflows/icp-stall89.yml). The same first 20 eligible releases from January 2, 2027 at 05:00 UTC receive additive commitments to the rule, memory, module, checkpoint and Phase 107 record. Missing extensions remain visible and cannot block earlier forecasts. The [monitor](watch.mjs) samples at minutes 13 and 43 during active windows. Samples are provisional and may be delayed.

[Settlement](settle.mjs) requires the original complete filings and 420 daily windows plus all timely commitments, then checks forecasts against the live Lab. The gain target is the exact historical seven-neighbor loss ratio, 439642432/489283724, against the schedule. There is no automatic promotion, voting, backfill or change to the 90-day trial.

## Reproduction

Use the [project prerequisites](../bounded100/README.md#reproduction), Node 24, Python 3.11 or later, Lean 4.19 and the pinned Motoko toolchain. Run in `governor/`

```sh
npm ci --ignore-scripts
bash mix108/verify.sh
```

Add `--inputs` to rebuild the fleet evidence using the restored Phase 78 registry and Phase 87 filings. Add `--live` to repeat the live checks. Publication tests use disposable Git repositories. For prospective scores, follow the [ledger setup](../bounded100/README.md#reproduction) through the witness step and run `node mix108/settle.mjs`.

For the optional adapter check, restore the [original project weights](../specialist/README.md#public-deployments-and-reproducibility), Phase 87 filings and [native prerequisites](../timing107/EXPERIMENTS.md#reproduce-the-optional-native-test). Run `bash mix108/head.sh` with Zig 0.14.1. The script checks the packed artifacts, captures the original states, builds both readouts and compares the output against the published diagnostic.
