# Phase 107 · When will a release deploy?

[Interactive dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?timing107) · [SSGI Training Lab](https://dashboard.internetcomputer.org/canister/v6cnf-6iaaa-aaaeo-qabmq-cai) · [Results](report.json) · [Forecast ledger](https://github.com/adecker-web/icp-governance-lab/tree/phase89-forecasts)

**Decision — keep Phase 107 in the read-only comparison.** Forecasts for the next 24 hours scored 3.24% better than the scheduled baseline, with the same seven false alarms and zero misses. The separate day-21 estimate got worse. Four required checks failed. No model has been promoted.

We [published the plan](https://github.com/adecker-web/icp-governance-lab/commit/4bb0eafc9dc4d3afd3541ebc6e61a2bff6ca5fc6) before fitting, [locked the model and predictions](https://github.com/adecker-web/icp-governance-lab/commit/5e27253a098a5bd78b5b2893f1e502faed796678) before scoring and [published the results and comparison](https://github.com/adecker-web/icp-governance-lab/commit/a83264739401abfe22769775310796437ef1beb6). Earlier phases had already exposed these outcomes. The history is development evidence. The [additional experiments](EXPERIMENTS.md) below took place after scoring and have no path to live predictions.

## Timing and competing releases

The [isolated canister](Lab.mo) fits the model on installation from 52 historical releases and exposes only checkpoint and prediction queries. Each query receives bounded integer inputs. A separate [evidence builder](source.mjs) reconstructs the proposal and competing switches that were visible at the observation time. The project retains every previous forecast.

* **Timing.** Use the 42 observed deployments to estimate time to first arrival. Spread each arrival over a two-hour interval centered at its historical delay. Triple the weight of matches to the filing category and double the weight of observations in the later half of training. A uniform background term leaves positive mass for late arrivals. The weights are modeling choices.
* **Remaining time.** Given a release still pending at time `t`, the probability of deployment by `u` is `p × (A(u) − A(t)) / (A(H) − A(t))`, rounded down to basis points. Here `A` is accumulated timing mass, `H` is the original deadline and `p` is the updated probability by that deadline. This separates the timing of an arrival from whether one will occur. Absence of a rollout can change the near-term forecast even without a new filing.
* **Related switches.** Among 132 positive gaps between switches, the largest supported ratio was 1,698 to 81 seconds. The integer geometric mean sets a 370-second cutoff. A gap longer than that starts a new group. Once two distinct subnets switch, divide the latest scheduled odds by two per group, capped at four groups. This is a timing heuristic. It cannot establish shared ownership or coordinated intent.

## Historical scorecard

The same 23 delayed releases each contributed a check at the start and six hours later. Each check forecasts deployment in the following 24 hours. Each release has equal weight. The 48-hour score averages the 48 hourly Brier losses at each check, giving 2,208 time points per method. The checks overlap and the releases share code ancestry.

| Method | Next 24 hours | Mean across 48 hours | False alarms | Misses |
|---|---:|---:|---:|---:|
| Scheduled estimates with linear interpolation | 0.106366 | 0.110989 | 7 | 0 |
| Scheduled estimates with learned timing inside each interval | 0.106366 | 0.084032 | 7 | 0 |
| Unweighted timing | 0.106814 | 0.086330 | 7 | 0 |
| Phase 107 | 0.102920 | 0.082404 | 7 | 0 |

Lower scores indicate smaller probability errors. The 48-hour gain was 1.94% against the stronger scheduled control and 25.75% against linear interpolation. Excluding #144468 reduced the next-day gain to 0.86%. No call changed at 50%.

**The four failed checks**

1. Next-day loss rose 0.44% on the six September releases. It fell 4.66% on the other 17.
2. Time-weighted day-21 loss during the first 12 hours rose from 0.027915 to 0.030234 against Phase 106.
3. [#144832](https://dashboard.internetcomputer.org/proposal/144832) alone extended false alarm time from 7h 28m 31s to 7h 59m 32s. Two switches 18 seconds apart counted as one group. The estimate remained at 56.94% versus Phase 106's 39.81% until the third switch 31m 01s later. Both rules had zero missed time.
4. Leaving out the 11-member connected family raised next-day loss from 0.097378 to 0.100109 on the remaining 12 releases.

## What changed while waiting

The [post-score trace](diagnostic.json) asks a different question. Hold the initial 24-hour deadline fixed as time passes. Five initially wrong calls crossed below 50%, and three initially correct calls did too. The 46 rolling checks above keep their original labels and estimates.

[#144468](https://dashboard.internetcomputer.org/proposal/144468) started at 79.07% versus 86.86% on the schedule. The conditional first-day forecast crossed from 50.00% to 49.99% after 8h 24m. Ideal polling would have first observed this at 8h 43m. The release deployed after 28h 55m 58s. The first tracked deployment request had led the actual switch by only 21 whole seconds.

[#144660](https://dashboard.internetcomputer.org/proposal/144660) and [#145265](https://dashboard.internetcomputer.org/proposal/145265) had the same initial inputs and crossing time, yet both arrived in the first day. A request was already visible at the crossing for #144660 alone. The case supports checking new evidence before treating elapsed time as decisive. Request timestamps were excluded from fitting and inference.

## Verification and operation

[Lean](Rules.lean) proves positive remaining mass, monotonicity, endpoint and probability bounds, mass conservation and the direction of the odds adjustment. These statements cover exact arithmetic. [Python](replay.py) rebuilt the historical records and rational losses independently. The [boundary tests](../tests/timing107.mjs) covered 82,329 time points and both sides of the group cutoff. The [Lab receipt](opening.json) binds the module and checkpoint. Live predictions matched 50 historical records, including four extra event checks, and 210 controls. The [local verifier](validate.mjs) rejected 856 altered records. Certification does not validate the forecast assumptions.

The [publication run](https://github.com/adecker-web/icp-governance-lab/actions/runs/53216732167) exercised the additive comparison and the [monitor](watch.mjs). The same first 20 eligible releases beginning January 2, 2027 at 05:00 UTC receive timely commitments to a policy, module, checkpoint and prior event record. The workflow checks at minutes 13 and 43 during active windows. The monitor reports the chance by the original first-day cutoff and the day-21 estimate. Samples are provisional. Delayed data or a missed job can leave gaps.

[Settlement](settle.mjs) requires all 20 timely records, complete filings and all 420 original daily windows. It checks predictions against the live Lab. Early deployments retain the cohort's existing handling. No backfill, automatic promotion, voting, or change to the 90-day trial.

## Reproduction

Use the [project prerequisites](../bounded100/README.md#reproduction), Node 24, Python 3.11 or later, Lean 4.19 and the pinned Motoko toolchain. In `governor/` run

```sh
npm ci --ignore-scripts
bash timing107/verify.sh
```

Add `--inputs` to rebuild inputs with the restored Phase 78 registry and Phase 87 filings. Add `--live` to check the deployed canister. The publication tests use disposable Git repositories. Run the [optional decoder experiment](EXPERIMENTS.md#language-model) separately. For prospective scores follow the [existing setup](../bounded100/README.md#reproduction) through the witness step, then run `node timing107/settle.mjs`. The [workflow](../../.github/workflows/icp-stall89.yml) includes the separate sampling commands.
