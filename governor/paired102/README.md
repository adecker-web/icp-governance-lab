# Phase 102 · Base and variant rollouts

[Explore the forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?paired102) · [SSGI Training Lab](https://dashboard.internetcomputer.org/canister/u5oed-kqaaa-aaaeo-qabka-cai) · [Study plan](PROTOCOL.md) · [Scores and outcomes](report.json) · [Comparison ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Keep Phase 101 as the reference.** Phase 102 increased the primary deadline loss by 14.0%. It correctly identified one more variant deployment at hour 12 and missed one more parent deployment. Using release descriptions helped the separate prediction of which members of a pair would deploy. We could not establish that one release displaced the other.

We published the [study plan](https://github.com/adecker-web/icp-governance-lab/commit/4f8cedd88284c6adaea786ebda66fe31079d5a82) before fitting and [froze the policy and forecasts](https://github.com/adecker-web/icp-governance-lab/commit/f7d2634dc1258940cbb481b65803bd80dce279ad) before grading. Earlier work had examined the outcomes, including the Phase 101 miss on #144948. This is a historical development replay. The future comparison has no scores yet.

## Which releases reached a tracked subnet by day 21?

We counted first observed GuestOS transitions on 47 tracked subnet records. Two of 25 filings deployed before the delayed forecast. Of the remaining 23, thirteen deployed by the deadline. There were 94 checks across these releases. The primary Brier loss averages squared probability errors within each release and gives each release equal weight. Lower is better.

| Forecast | September, 6 | October–December, 17 | All 23 | False alarms / misses at 12 h |
| --- | ---: | ---: | ---: | ---: |
| Equal weights | **0.031168** | 0.066053 | 0.056953 | 0 / 1 |
| Phase 101 | 0.031246 | **0.063058** | **0.054759** | 0 / 1 |
| Initial adjustment | 0.055512 | 0.063836 | 0.061664 | 1 / 1 |
| Waiting time | 0.055534 | 0.064498 | 0.062159 | 1 / 1 |
| Phase 102 including counterpart timing | 0.055682 | 0.064802 | 0.062423 | 0 / 1 |

At the first check Phase 102 retained the two false alarms on #144832 and #144946, with no misses. At hour 12, fourteen releases were still waiting. Both Phase 101 and Phase 102 made one error there. Adding counterpart timing avoided the waiting model’s false alarm on #144832 but raised average loss in both periods. All next-day probabilities stayed the same, with loss 0.107816.

### Every change of side at 50%

| Proposal | Role | Elapsed | Phase 101 | Phase 102 | Result by deadline |
| --- | --- | ---: | ---: | ---: | --- |
| [144021](https://dashboard.internetcomputer.org/proposal/144021) | Parent | 12 h | 56.92% | 46.92% | Deployed |
| 144021 | Parent | 24 h | 54.76% | 44.76% | Deployed |
| [144948](https://dashboard.internetcomputer.org/proposal/144948) | Variant | 12 h | 47.06% | 57.06% | Deployed |
| 144948 | Variant | 24 h | 45.48% | 55.48% | Deployed |

We changed 48 probabilities. Sixteen checks had no direct eligible link and 30 had insufficient support. No additional check failed the consistency-of-direction test. Grouping the 23 subjects through shared versions or nonempty bases yielded two connected groups of 11 and 12. Dropping one group helped the new rule and dropping the other hurt it. These are correlated observations.

## How the model works

Of 52 earlier delayed releases, ten parent revisions yielded eligible pairs in each direction. The rule checks direct references at the first forecast. A parent can itself be a variant. It ignores siblings as direct counterparts and excludes training examples that share a revision with the current pair. Published evidence must predate the relevant check. We score a first transition exactly at the deadline as a deployment. A transition exactly at a check cannot inform that forecast.

The query-only Motoko [Lab](Lab.mo) fits the [timing table](Learn.mo) from the archived lessons. It compares historical pairs with similar variant wording against all eligible pairs for that role. Adding half a count to each feasible outcome keeps sparse frequencies finite. The adjustment is half the difference between those two marginal probabilities. It must retain its direction after removing any one contributing parent revision and have at least two examples on either side. A bound of ten percentage points, the next-day probability floor and the 100% ceiling apply. Phase 101 supplies the starting probability. The original language decoder is unchanged.

### Which members of the pair deployed?

At the first check, the four-outcome Brier loss fell from **0.965278** with pooled counts to **0.700810** with variant wording, a 27.4% improvement. This comparison uses a separate control and the sum of squared errors over four outcomes. Its scale differs from the binary deadline measure. Each subject has its own direction and deadline. A pair may appear from both sides.

| Outcome by the subject’s deadline | Neither | Parent only | Variant only | Both |
| --- | ---: | ---: | ---: | ---: |
| Linked cases | 1 | 11 | 4 | 2 |

Both means that each release reached at least one tracked subnet. They need not have been active simultaneously. A variant-only outcome does not establish substitution.

### Can early variant arrival cause a parent to stay inactive?

Among eight parent subjects, just one variant arrived strictly before hour 12. Its parent stayed inactive. Six of the other seven parents deployed. The raw difference was −85.7 percentage points. Selection into early rollout was uncontrolled.

Assume two well-defined early rollout regimes and consistency with the observed parent outcome. Each of eight parents still lacks its outcome under the other regime. Assigning the missing outcomes every possible value gives an average effect from **−7/8 to +1/8**, or **−87.5 to +12.5 percentage points**. This is an identification interval for this sample. It is compatible with benefit, no effect or harm. It is not a statistical confidence interval.

[Lean](Rules.lean) verifies the arithmetic bounds, their endpoints and the limits on individual forecast changes. Tests enumerate 65,536 completions over all nonempty four-cell count tables of size at most eight. Neither check proves the causal assumptions, predictive performance or the safety of a proposed upgrade.

## Exploratory finding after grading

Phase 102 lowered loss on all ten variant subjects, raised it on seven of eight parents and left five unlinked subjects unchanged. To understand that difference we reused the frozen outputs, switching adjustments on and off by role. We chose this diagnostic after seeing the results. It cannot qualify a model for the registered comparison.

| Adjustment | Neither role | Parents only | Variants only | Both roles |
| --- | ---: | ---: | ---: | ---: |
| Initial evidence | 0.054759 | 0.069567 | **0.046856** | 0.061664 |
| Waiting time | 0.054759 | 0.070048 | 0.046870 | 0.062159 |
| Waiting and counterpart arrival | 0.054759 | 0.068537 | 0.048645 | 0.062423 |

Applying only the initial adjustment to variants would have lowered overall loss by **14.4%** relative to Phase 101. It would have made no threshold errors on the 14 subjects still waiting at hour 12 while retaining both initial false alarms. The waiting variant estimate is almost identical. These numbers share the same outcomes used to select the rule. A useful next test would freeze that simple direction-specific rule before observing new families and compare it to Phase 101, equal weights and the full paired rule. No additional policy was activated. [All diagnostic runs](diagnostic.json) · [Calculation](diagnostic.mjs)

## Verification and prospective scoring

The [certified checkpoint](opening.json) binds the model, input keys and historical predictions. The [manifest](manifest.json) pins the module and checkpoint. A separate [Python replay](replay.py) reconstructs the historical inputs from prior records, proposal documents and [first transitions](events.json), regenerates every decision and the exact checkpoint, and checks scores and bounds. The [validator](validate.mjs) compares the live Lab against local predictions, including reversed batches, 341 controls and 940 altered historical records. The initial client check passed a nonexistent property to the local predictor. We fixed the client and repeated validation against the same frozen Lab. Neither the weights nor the predictions changed.

The existing [workflow](https://github.com/adecker-web/icp-governance-lab/actions/runs/53201197736) verified all 94 records on January 1. The same first 20 eligible releases from January 2, 2027 at 05:00 UTC are used. Each [policy record](forward.mjs) binds the original filing, Phase 101 record, training memory, rule, Lab, module and checkpoint before evaluation. The [scorer](settle.mjs) reconstructs branches from earlier evidence and requires 20 timely records and 420 mature daily windows. Missing records block Phase 102 scoring. Original forecasts continue independently. No late insertions, replacements, automatic promotion, proposal submission, votes or changes to the 90-day trial.

## Reproduction

Use the [Phase 100 prerequisites](../bounded100/README.md#reproduction), Node 24, Python 3.11 or later, Lean 4.19 and the project Motoko toolchain. From the governor directory, run the following commands.

```sh
npm ci --ignore-scripts
bash paired102/verify.sh
```

Add `--inputs` to rebuild the frozen features and outcomes from the restored Phase 78 registry and Phase 87 proposal archives. Add `--live` to verify the public Lab. The default path checks the saved certificates, builds the Wasm, compares the independent implementations and exercises a local disposable ledger and the dashboard. To check the future comparison, follow the [prospective preparation](../bounded100/README.md#reproduction) through the witness step, then run `node paired102/settle.mjs`.
