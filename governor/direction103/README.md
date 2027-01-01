# Phase 103 · When to adjust a forecast

[Explore the live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?direction103) · [Training Lab](https://dashboard.internetcomputer.org/canister/u2pcx-hiaaa-aaaeo-qabkq-cai) · [Scores](report.json) · [Public ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Phase 103 passed the historical checks and remains advisory.** The rule learned to adjust only variants in this archive. Across 23 delayed GuestOS releases the average deadline Brier loss fell 14.4% compared with Phase 101 and 24.9% compared with Phase 102. It matched the simpler variant-only rule on every forecast. The extra machinery has yet to show an accuracy advantage over that simpler rule.

The [plan](https://github.com/adecker-web/icp-governance-lab/commit/a152844d744cf7d271b1dbea1944f254e992e008) preceded fitting. We [froze the rule and predictions](https://github.com/adecker-web/icp-governance-lab/commit/f42a37509c50d6ad48ec1549bd4fd2dfd33bce15) before scoring. Phase 102 had already used these outcomes to discover the variant-only approach. This historical replay cannot establish accuracy on new families, causation or the safety of an upgrade. The 20-release comparison is still pending.

## Results

A release counts as deployed when the registry first shows its version on any of the 47 tracked subnet records by the day-21 deadline. Two of the original 25 releases deployed before the first delayed check. Of the remaining 23, thirteen deployed by the deadline. We averaged each release’s squared probability errors over its eligible checks and then gave each release equal weight. Lower Brier loss is better.

| Forecast | September, 6 | October–December, 17 | All 23 | False alarms / misses at hour 12 |
| --- | ---: | ---: | ---: | ---: |
| Equal weights | 0.031168 | 0.066053 | 0.056953 | 0 / 1 |
| Phase 101 | 0.031246 | 0.063058 | 0.054759 | 0 / 1 |
| Phase 102 | 0.055682 | 0.064802 | 0.062423 | 0 / 1 |
| Variant-only initial adjustment | **0.029673** | **0.052921** | **0.046856** | 0 / 0 |
| Family weighting without stress tests | 0.055512 | 0.065194 | 0.061361 | 1 / 1 |
| Phase 103 | **0.029673** | **0.052921** | **0.046856** | 0 / 0 |
| Combined stress test | 0.031246 | 0.063058 | 0.054759 | 0 / 1 |

Phase 103 changed 52 variant probabilities. It left 26 parent checks and 16 checks with no eligible direct link unchanged. Every next-day forecast stayed fixed, with loss 0.107816. At 12 hours, all 14 releases still awaiting deployment were on the correct side of 50%. The two earlier false alarms remained.

| Proposal | Elapsed | Phase 101 | Phase 102 | Phase 103 | Actual |
| --- | ---: | ---: | ---: | ---: | --- |
| [144021](https://dashboard.internetcomputer.org/proposal/144021), parent | 12 h | 56.92% | 46.92% | 56.92% | Deployed |
| 144021 | 24 h | 54.76% | 44.76% | 54.76% | Deployed |
| [144948](https://dashboard.internetcomputer.org/proposal/144948), variant | 12 h | 47.06% | 57.06% | 57.06% | Deployed |
| 144948 | 24 h | 45.48% | 55.48% | 55.48% | Deployed |

Only the two checks on #144948 crossed 50% relative to Phase 101. Several checks refer to the same release.

## What the Lab learned

The [source builder](source.mjs) preserves the Phase 102 direct pair, evidence cutoff and reference to each earlier record. Only information available strictly before a check can enter the underlying forecasts. The Phase 103 adjustment has no dependence on the elapsed time, proposal number, later counterpart arrival or evaluation outcome.

From 52 earlier delayed releases we inherited ten training pairs with observations in each direction. Connecting the parent and variant revisions and their nonempty bases transitively gives six families. A future case cannot use an overlapping training family. Training deadlines must precede the first check. Both roles use the same [model](model.mjs), and the [Motoko implementation](Learn.mo) fits its counts independently on the Lab.

For each role, calculate the deployment rate within each family for explicit activation and other readable wording. Average families equally within each class. Take the difference between the activation and other class means. This limits the influence of a long chain of related releases. With up to ten training subjects per direction, a scale of 2,520 represents every within-family rate exactly.

There must be at least two families in each class before perturbation. Recalculate the difference after deleting each family or reversing one subject’s recorded deployment. With the unmodified case, that gives 17 scenarios per role on the complete archive.

| Role | Original difference | Range across scenarios | Decision |
| --- | ---: | ---: | --- |
| Parent | +33.33 points | 0 to +83.33 points | Keep Phase 101 |
| Variant | +100 points | +50 to +100 points | Adjust using the description |

These are sensitivity ranges on the training sample. They have no statistical coverage probability. If the range includes zero the original probability stays fixed. Otherwise take the endpoint nearest zero and use one quarter of it for an activation, reversing the sign for other wording. Truncate toward zero in basis points, cap the move at ten percentage points, and preserve the next-day floor and 100% ceiling. The training evidence determines the direction. Synthetic tests also check a case where only parents qualify with the opposite sign.

## Sensitivity to limited data

- **Omit a training family and fit again.** Four of six refits kept the full improvement. Two left just one comparison family in a class, causing all adjustments to stop. Neither of those refits improved on Phase 101.
- **Omit an evaluation group.** The 23 historical subjects form just two connected groups. On the remaining 12 releases the loss went from 0.079312 to 0.065176. On the remaining 11 it went from 0.027973 to 0.026872. The rule was held fixed.
- **Apply both disruptions at once.** With one training family missing and a remaining label reversed, the variant contrast can reach zero. Requiring this stronger protection would cancel all 52 adjustments.
- **Reverse an evaluation outcome.** Holding the observed check times fixed, changing any one of #144740, #144830 or #144948 from deployed to inactive would erase the overall improvement. This does not suggest the registry was wrong. It measures how much the score depends on a few releases.

The [independent replay](replay.py) used exact rational arithmetic and enumerated all 1,024 label assignments for the ten affected evaluation subjects. Separately, [boundary tests](../tests/direction103.mjs) compared 16,384 conditions across the 1,024 assignments of the ten training variants.

## What prevented the last corrections?

After scoring, we [enumerated every permitted deadline estimate](reach.mjs) at all 94 checks. The four wrong calls concerned the same two releases at hours zero and six. None could move below the 50% threshold under the registered limits. In integer basis points the highest negative call is 4,999.

| Parent at the first check | Deadline estimate | Next-day estimate | Minimum deadline cut | Minimum next-day cut |
| --- | ---: | ---: | ---: | ---: |
| [144832](https://dashboard.internetcomputer.org/proposal/144832) | 81.39% | 63.11% | 31.40 points | 13.12 points |
| [144946](https://dashboard.internetcomputer.org/proposal/144946) | 73.30% | 57.01% | 23.31 points | 7.02 points |

A by-tomorrow deployment is also a by-deadline deployment. The next-day floor already exceeds 50% for both. Even if that floor were removed, the ten-point cap would still prevent either correction. These limits assume the earlier forecasts remain fixed. A useful next test would jointly estimate next-day arrivals, later arrivals and no deployment by the deadline, then derive both probabilities from the same distribution. Evidence would need to justify a change at both horizons. Earlier forecasts remain frozen.

[Lean](Rules.lean) verifies the interval projection, monotonicity under wider uncertainty, bounds and exact family scaling. The [threshold proof](Reach.lean) gives necessary and sufficient conditions for a permitted forecast on either side of 50%. These results apply to the arithmetic rules. They cannot guarantee predictive accuracy.

## Verification and future comparison

The [query-only Lab](Lab.mo) certifies the [checkpoint](opening.json) for the frozen model and 94 historical records. The [validator](validate.mjs) matched live outputs to local calculations in normal and reversed batches, tested 405 controls and rejected 1,128 altered records. The [independent replay](independent.json) also reproduced the exact checkpoint, scores, group omissions and refits. The original language decoder is unchanged.

The [GitHub workflow](https://github.com/adecker-web/icp-governance-lab/actions/runs/53203626003) verified the policy, certificate and 94 records on January 1, 2027. No filing was yet eligible. Starting January 2 at 05:00 UTC, the same first 20 eligible releases carry a [policy record](forward.mjs) binding the filing, Phase 102 publication, training memory, module, Lab and checkpoint. The [scorer](settle.mjs) requires all 20 timely records and 420 complete daily windows and checks the realized forecasts against the live Lab. A missing Phase 103 record prevents its score. The earlier models continue independently. No backfill, automatic promotion, voting, proposal submission or change to the original 90-day trial.

## Reproduction

Use the [project prerequisites](../bounded100/README.md#reproduction), Node 24, Python 3.11 or later, Lean 4.19 and the project Motoko toolchain. From the governor directory, run the following commands.

```sh
npm ci --ignore-scripts
bash direction103/verify.sh
```

Add `--inputs` to reconstruct the archival inputs using the restored Phase 78 registry and Phase 87 public filings. Add `--live` to verify the deployed Lab. The default path uses saved certificates and includes tests of both publishers against disposable local Git repositories. For the future comparison, follow the [prospective data preparation](../bounded100/README.md#reproduction) through the witness step, then run `node direction103/settle.mjs`.
