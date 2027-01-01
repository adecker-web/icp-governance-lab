# Phase 104 · Joint deployment forecasts

[Explore the live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?joint104) · [Training Lab](https://dashboard.internetcomputer.org/canister/utmjl-raaaa-aaaeo-qabla-cai) · [Full results](report.json) · [Read-only ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Keep Phase 104 in comparison only.** On 23 historical releases, the three-outcome forecast lowered joint Brier loss 16.3% against Phase 103. Loss fell 15.0% for the next day and 31.5% for the deadline. One initial false alarm remained, down from two, with zero missed deployments. The improvement did not hold in September or when one group of related releases was removed. The registered checks failed.

The [test plan](https://github.com/adecker-web/icp-governance-lab/commit/940aeb7e4122def138a056da6baa1b8cdaa008e9) preceded fitting and the [frozen forecasts](https://github.com/adecker-web/icp-governance-lab/commit/0d44bacc4677ac2da09585d648f3c8d9abcd05e0) preceded scoring. The outcomes of the earlier phases informed this design. Treat all historical results as development evidence. The live comparison has yet to establish an advantage on unseen releases.

## What changed

Phase 103 could only adjust the deadline estimate. Its next-day probabilities already exceeded 50% for both false alarms. Phase 104 fits a small timing model in the separate SSGI Training Lab. It leaves the language decoder and all earlier forecasts intact.

At each check, the model assigns 10,000 basis points across three possible outcomes.

1. A first deployment on a tracked subnet within the next 24 hours.
2. A first deployment at or after that boundary through the original day-21 deadline.
3. No tracked deployment by that deadline.

An arrival exactly at the check belongs to the first outcome. The deadline includes an arrival exactly at its close. Checks occur at hours 0, 6, 12, 24, 48 and 72 from the delayed origin, only while waiting. Of 25 evaluation releases, two deployed before that origin. Thirteen of the remaining 23 deployed by day 21. The label requires an observed version transition on one of 47 tracked registry records. A proposal to deploy does not determine the label.

**Timing.** The [source builder](source.mjs) reconstructs 52 earlier completed releases. For each check, count only histories still waiting at that check with the same description category and presence or absence of a related filing at origin. One history contributes at most once per cell. If n qualify and k met a given horizon, its blended forecast in basis points is floor((8p + 10000k) / (8 + n)), where p is the Phase 103 probability. Empty cells retain the prior.

**Rollout history.** For base releases with a direct variant that explicitly enables a feature, reconstruct the [registry snapshot](fleet.json) strictly before the first check. Count records running the named predecessor (B) and those running an earlier activation of that predecessor with the same normalized variant label (A). The older filing must precede the parent filing by more than a day. Use the same snapshot for all checks. Multiply both cumulative estimates by (B + 8) / (A + B + 8), rounding down. Preserve both when A is zero. Missing revisions count toward neither group. The two constants of eight were fixed design choices. The multiplier is a hypothesis about competition between versions, with no causal interpretation.

The difference of the cumulative estimates gives the middle probability. The remaining mass goes to no deployment. [Lean](Rules.lean) proves nesting, bounds, conservation of mass and the unchanged case. The proof covers the arithmetic, not the quality of the evidence.

## What happened in the replay

The [scorer](grade.mjs) averages losses within each release and then across releases. The joint score sums squared probability errors over all three outcomes. Each binary score uses one squared error. Compare models within a column. Lower is better.

| Model | Joint | Deadline | Next day |
| --- | ---: | ---: | ---: |
| Phase 103 | 0.206169 | 0.046856 | 0.107816 |
| Timing alone | 0.193512 | 0.044325 | 0.099742 |
| Rollout history alone | 0.187618 | 0.035853 | 0.100878 |
| Phase 104 | **0.172628** | **0.032102** | **0.091613** |

| Period | Releases | Model | Joint | Deadline | Next day |
| --- | ---: | --- | ---: | ---: | ---: |
| September | 6 | Phase 103 | **0.199304** | **0.029673** | **0.100543** |
| September | 6 | Phase 104 | 0.203050 | 0.033678 | 0.100745 |
| October–December | 17 | Phase 103 | 0.208592 | 0.052921 | 0.110383 |
| October–December | 17 | Phase 104 | **0.161891** | **0.031546** | **0.088390** |

The timing estimate changed all 94 forecasts. Rollout evidence affected 12 checks across two base releases, both associated with the same feature. The evidence is concentrated.

| First check | Matching variant / predecessor | Phase 103 deadline | Phase 104 next day | Later | None | Phase 104 deadline |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [144946](https://dashboard.internetcomputer.org/proposal/144946) | 38 / 0 | 73.30% | 10.20% | 3.19% | 86.61% | 13.39% |
| [144832](https://dashboard.internetcomputer.org/proposal/144832) | 3 / 35 | 81.39% | 57.37% | 17.98% | 24.65% | 75.35% |

Neither deployed by the deadline. For #144946 the timing model alone raised the deadline forecast to 77.02%. The prior rollout of #144830 changed the call. Keeping five of the 38 matches was sufficient for the forecast to fall below 50%, while keeping four was insufficient. This boundary applies to that forecast with all other inputs held fixed.

For #144832 the model still predicted deployment at hours zero and six. By hour 12 its estimate had fallen to 45.60%. Both models classified all 14 releases still waiting at that point correctly for the deadline. All eight changes of side across both horizons are in [the report](report.json). Two deadline calls changed, both for #144946. Six next-day calls changed across #144740, #144946 and #144948. All eight changes were in the correct direction on this replay. These are repeated checks on three releases.

## Where the gain disappears

- **Remove both earlier false alarms.** Joint loss across 21 releases fell from 0.184449 to 0.167872, an improvement of 9.0%.
- **Omit one training history at a time.** Across 52 refits of the new timing model with Phase 103 fixed, joint loss ranged from 0.165697 to 0.177937. The original baseline was 0.206169.
- **Remove one connected evaluation group.** Only two groups exist. On the 12 remaining releases joint loss fell 34.1%. On the other 11 it rose 7.2%. This failed the group check.
- **Separate the periods.** September worsened on all three scores. The timing model reduced confidence on two base releases that deployed promptly, #143904 and #144117. Those errors outweighed improvements on the other four. This failed all three September checks.

### Can a smaller adjustment repair the result?

This [diagnostic](blend.mjs) was added after scoring. It does not change the frozen rule. Consider a common weight x between zero and one on Phase 104, keeping the rest on Phase 103. Before any further rounding, the change in joint loss is a quadratic in x. For September it equals

$$
\Delta L(x) = \frac{85{,}463{,}520x + 49{,}395{,}000x^2}{36{,}000{,}000{,}000}.
$$

Both terms are positive for every positive weight. The same holds on the weaker 11-release group. On both subsets, rollout alone equals Phase 103 and timing alone equals Phase 104 at every check. Any fixed convex mixture of all four models therefore reduces to the same calculation with x equal to the total weight on the two models using timing. A zero weight ties the baseline and fails the required strict group improvement.

[Lean](Blend.lean) checks the squared-error expansion and the sign for every positive rational weight up to one, given the [integer coefficients](blend.json). The independent replay recovers those coefficients by exact interpolation at zero, one half and one. The calculation concerns these forecasts on these subsets. A useful next experiment would test when the historical timing reference is transferable, especially for base releases with different kinds of related filings. Its selection rule must be learned without using these outcomes as new test evidence.

## Verification and prospective evaluation

The [query-only Lab](Lab.mo) derives the counts from the embedded histories on installation. Its [certified checkpoint](opening.json) commits the rule, model and forecast records. The validator compared all 94 predictions in different batch sizes and orders, checked 394 controls and rejected 2,068 modified records. The [independent Python replay](replay.py) reconstructed the records, checkpoint, scores, refits and 39 registry sensitivity scenarios. The [dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?joint104) checks a selected historical prediction against the deployed Lab. Its local simulations are separate.

The [workflow run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53207457014) verified the policy, certificate and 94 historical records on January 1, 2027. No filing was eligible. Starting January 2 at 05:00 UTC, the same first 20 eligible releases bind the rule, memory, Lab, module, checkpoint and Phase 103 publication at filing. The [prospective scorer](settle.mjs) requires 20 timely witnesses and all 420 daily windows, reconstructs the check-time forecasts and checks them against the live Lab. A missing Phase 104 record blocks its own score. Earlier models can publish independently. No backfill, automatic promotion, proposal submission, vote or change to the 90-day experiment.

## Reproduction

Use the [project prerequisites](../bounded100/README.md#reproduction), Node 24, Python 3.11 or later, Lean 4.19 and the project Motoko toolchain. Run from the governor directory.

```sh
npm ci --ignore-scripts
bash joint104/verify.sh
```

Add `--inputs` to reconstruct the archived inputs with the restored Phase 78 registry and Phase 87 public filings. Add `--live` to check the deployed Lab. The default verification uses saved evidence and disposable Git repositories for the publisher tests. For future scoring, follow the [prospective preparation](../bounded100/README.md#reproduction) through the witness step and run `node joint104/settle.mjs`.
