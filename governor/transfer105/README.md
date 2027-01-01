# Phase 105 · When should timing history count?

[Explore the forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?transfer105) · [Training Lab](https://dashboard.internetcomputer.org/canister/uunp7-4yaaa-aaaeo-qablq-cai) · [Full results](report.json) · [Public ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Keep Phase 105 in the read-only comparison.** Joint Brier loss fell 2.7% relative to Phase 104 across 23 historical releases. The September reversal disappeared. The model failed one registered requirement when a connected group was removed. The adaptive rule also lost to full timing in a separate replay of 42 earlier releases.

We published the [plan](https://github.com/adecker-web/icp-governance-lab/commit/2b85a8decfeb5c4f513376764356176fcf68c870) before fitting and [froze the policy and forecasts](https://github.com/adecker-web/icp-governance-lab/commit/a9e220c60cf08dfc1851545980707f9fed6fba5a) before scoring. Earlier phases had already studied the historical outcomes. These are development results. New releases are needed to measure generalization.

## What the Lab learned

Phase 104 combined two sources of evidence. Earlier deployment times adjusted the probabilities, then a separate rule accounted for earlier variants running on the network. The [Phase 104 analysis](../joint104/README.md) showed why a smaller common weight could not eliminate the September regression. Phase 105 chooses how much timing information to use at each check. The registry adjustment and the language decoder stay fixed.

The [source builder](source.mjs) reconstructs 52 completed releases. It groups 20 linked histories into six connected families using the Phase 103 revision graph. Each of the 32 remaining histories has its own family. There are 12 filing months. The [query-only Lab](Lab.mo) fits counts on installation by description category, presence of a related release at the initial check and elapsed time. Only histories still waiting at that check contribute.

1. Start with Phase 103. Calculate the full Phase 104 timing estimate before applying the registry multiplier.
2. Try nine weights from 0% through 100% in increments of 12.5 percentage points. Round both cumulative probabilities down in basis points and derive the three outcomes by subtraction.
3. Compare each candidate with the starting estimate on the matching outcomes. Repeat after dropping each represented family or filing month separately. Keep the candidate fixed as the outcome mix changes.
4. Withhold timing if any removal leaves no evidence. Otherwise, discard candidates that increase either next-day or deadline squared loss in any scenario. Maximize the smallest mean reduction in joint loss across scenarios. Compare integer ratios exactly and break ties toward less movement.
5. Apply the existing rollout multiplier. A zero timing weight still allows the registry evidence to change the forecast.

The [Lean proof](Rules.lean) covers interpolation bounds, the ordering of the two horizons, conservation of probability and the sign of a positive worst-case gain. The empirical protection applies to the training scenarios before the rollout multiplier. It cannot guarantee a gain on another release.

## Results

The target is the first deployment on one of the 47 tracked subnet records. The possible outcomes are deployment in the next 24 hours, later through the original inclusive day-21 deadline, or absent by that deadline. See the [cutoffs](../joint104/README.md#what-changed). Two of 25 subjects had already deployed at the delayed origin. Thirteen of the other 23 deployed by the deadline.

The [scorer](grade.mjs) averages the checks within a release, then weights releases equally. The joint loss sums the three squared probability errors. A binary loss measures one horizon. Lower is better within each column.

| Method | Joint | Deadline | Next day |
| --- | ---: | ---: | ---: |
| Phase 103 | 0.206169 | 0.046856 | 0.107816 |
| Rollout adjustment alone | 0.187618 | 0.035853 | 0.100878 |
| Phase 104 | 0.172628 | 0.032102 | 0.091613 |
| Month exclusions only | **0.167269** | **0.030176** | **0.087767** |
| Family exclusions only | 0.167944 | 0.030654 | 0.088134 |
| Registered Phase 105 | 0.167944 | 0.030654 | 0.088134 |

Phase 105 withheld timing on 34 checks. Four had insufficient evidence and 30 lacked a qualifying improvement. It selected the full weight on 53 checks and 62.5% on seven. All seven partial moves produced the same rounded probabilities as the full move. The family-only rule matched all 94 final forecasts. Month exclusions alone scored slightly better. We kept the registered model.

| Period | Phase | Joint | Deadline | Next day |
| --- | --- | ---: | ---: | ---: |
| September, 6 releases | 103 | 0.199304 | 0.029673 | 0.100543 |
| | 104 | 0.203050 | 0.033678 | 0.100745 |
| | 105 | **0.196638** | **0.028340** | **0.099210** |
| October–December, 17 releases | 103 | 0.208592 | 0.052921 | 0.110383 |
| | 104 | 0.161891 | 0.031546 | 0.088390 |
| | 105 | **0.157817** | **0.031470** | **0.084225** |

No call crossed 50% compared with Phase 104 at either horizon. There was one initial deadline false alarm and no missed deployment. All 14 deadline calls at hour 12 were correct. Removing the two original Phase 103 false-alarm subjects left a 3.0% joint improvement over Phase 104 on the other 21 releases.

### The failed group check

Holding out each connected group from scoring left samples of 12 and 11 releases. Relative to Phase 103, joint loss fell 33.8% on the 12 but rose 1.5% on the 11. **The latter result failed the test.** Against Phase 104, the same subsets were 0.4% worse and 5.3% better respectively.

[Post-score attribution](trace.json) showed 15 releases improved, seven tied and one worsened versus Phase 103. [Proposal 144468](https://dashboard.internetcomputer.org/proposal/144468) accounts for the weaker group’s net loss increase. The model assigned 86.86% to deployment within 24 hours at the first check. Deployment took about 29 hours. Removing just this subject turns the loss increase into a reduction. The subject remains in the official score.

### The remaining false alarm

For [144832](https://dashboard.internetcomputer.org/proposal/144832), all nine initial deadline estimates lay between 75.35% and 76.08%. After six hours the range was 72.57% to 72.64%. None could bring the forecast below 50%. The base never deployed by day 21.

The [registry reconstruction](trace.mjs) identified two distinct signals. Both direct variants had already been filed by the first check, a pattern absent from every training base. Later, four tracked subnets switched to [variant 144830](https://dashboard.internetcomputer.org/proposal/144830) between 12:28 and 13:00 UTC on November 16, 2026. The fourth switch occurred 14,407 whole seconds before the 12-hour check. Those transitions were unavailable at the first two checks. They suggest testing an earlier reassessment triggered by registry changes. They do not establish that the variant prevented the base from deploying.

## Earlier replay and verification

The [separate replay](rolling.mjs) uses an earlier equal-weight forecast from the Phase 99 archive. At each origin with eight or more completed histories, reconstruct the training families and timing counts using only releases already closed. No rollout multiplier is used. This proxy exercise covers 129 checks on 42 releases. The adaptive joint loss was 0.379283 versus 0.393402 for the unchanged forecast and 0.361135 for full timing. Adaptive loss was 5.0% higher than full timing here. This limits confidence in the new rule.

The [independent Python replay](replay.py) used exact fractions and individual outcomes to reproduce both sets of forecasts and scores, the [checkpoint](opening.json), the registry transitions and the group attribution. The deployed Lab matched all 94 predictions in different orders and batch sizes. The validator checked 394 controls against the Lab and rejected 2,538 modified records. Local tests also covered 1,578 selection decisions and 275,184 rollout boundaries.

The [GitHub workflow](https://github.com/adecker-web/icp-governance-lab/actions/runs/53211566559) verified the policy, certificate and 94 records. No filing was eligible yet. The first 20 eligible releases starting January 2, 2027 at 05:00 UTC bind the rule, training memory, Phase 104 publication, Lab, module and checkpoint. The [prospective scorer](settle.mjs) requires 20 timely witnesses and 420 daily windows and checks the realized forecasts against the Lab. Missing evidence withholds the new score. Earlier models can publish independently. No backfill, promotion, proposal submission, voting or change to the 90-day experiment.

## Reproduction

Use the [project prerequisites](../bounded100/README.md#reproduction), Node 24, Python 3.11 or later, Lean 4.19 and the project Motoko toolchain. From the governor directory run

```sh
npm ci --ignore-scripts
bash transfer105/verify.sh
```

Add `--inputs` to rebuild from the restored Phase 78 registry and Phase 87 filings. Add `--live` to recheck the deployed Lab. The default path uses saved evidence and tests the publishers against disposable repositories. For future scoring, follow the [prospective preparation](../bounded100/README.md#reproduction) through the witness step and run `node transfer105/settle.mjs`.
