# Phase 18 · Autonomous governance simulation

[Try a historical proposal](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?simulation#scenario18) · [Twelve-way comparison](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?simulation#compare18) · [Protocol](PROTOCOL.md) · [Opening report](reports/opening.md) · [Audit data](reports/opening.json) · [Reports](reports/)

The simulator compares advancing now, taking a smaller first step and waiting a week. It runs on SSGI Cloud Engine alongside the original 90-day trial. The public [canister](https://dashboard.internetcomputer.org/canister/u5idj-faaaa-aaack-qaava-cai) checks for open proposals on its own. The [interface](simulator.did) supports only queries. No dashboard action changes a record, a vote or a deployment.

## Example

[Proposal 144973](https://dashboard.internetcomputer.org/proposal/144973) requested a move from 20% to 40% of the fleet. The registry and language model estimated a 1.54% chance of reversal. The rollback predictor and Phase 17 each estimated 8.04%. The blended estimate was 5.87%. Under the default assumptions, the first forecast favored advancing and the other two favored staging. The simulator selected **30% first, then another check at hour 24**.

| Cost of exposure relative to delay | 25% detection by hour 24 | 50% | 75% |
|---|---|---|---|
| 8× | Advance | Advance | Advance |
| 24× | Stage | Stage | Stage |
| 72× | Hold | Stage | Stage |

The submitted rollout later reversed. Neither the outcome of a smaller step nor the benefit of a hold is known. The historical reconstruction gives no live credit. The CSV always exports the default decision and the nine alternatives in row order.

## Opening replay

| Forecast | Brier score ↓ | Reversed stages caught | Missed | False alarms |
|---|---:|---:|---:|---:|
| K · Continuous learning | 0.02926359 | 2 | 0 | 0 |
| L · Governance simulation | 0.03073568 | 2 | 0 | 0 |

Of 58 stages across 13 releases, the default rule selected 56 advances, two staged increases and zero holds. Both reversed stages came from a single incident. The three forecasts favored different actions on three stages. The preferred action changed on 22 stages when assumptions varied. The blended probabilities performed worse than Phase 17. Keep the cost assumptions separate from the probability forecast when interpreting the results.

## Reproduce

Use Node 24 in the governor directory. No wallet or deployment credentials are needed. To verify the archived receipts and replay locally, run

```sh
npm ci --ignore-scripts
node tests/simulation.mjs
node tests/simulation-ui.mjs
node simulation/publish.mjs --offline
```

To compare the independent client with the live module, receipts, 58 replay decisions and query results, run

```sh
node tests/simulator-live.mjs
node tests/simulation-ui.mjs --live
node simulation/publish.mjs --check
```

For the Motoko build use the [toolchain instructions](../README.md#reproduce-the-release) and point CORE to the Motoko core source directory.

```sh
export EVIDENCE_ID=qm55c-baaaa-aaack-qaana-cai
export ROLLBACK_ID=q63k3-nqaaa-aaack-qaaoa-cai
export LEARNER_ID=uuliv-tiaaa-aaack-qaauq-cai
export SIMULATOR_ID=u5idj-faaaa-aaack-qaava-cai
make test18
```

On Linux x86-64 with local sockets available, run `make replay18` for the [isolated integration test](../../.github/workflows/icp-simulator-test.yml). PocketIC replaces the network and all three source addresses with fixtures. It exercises the three choices, a repeated test difference, a closed proposal, a missing receipt, a subsequent label and duplicate prevention. With all earlier build dependencies and identifiers available, `make verify18` checks the 28 installed modules and public dashboard assets against the bundles.

## Implementation

- [Observer](Simulator.mo), [decision model](Decision.mo), [build](build.py) and [independent implementation](model.mjs)
- [Source pins and certificate verification](api.mjs), [evidence matching](score.mjs), [reconstruction](history.mjs) and [metrics](metrics.mjs)
- [Dashboard](../ui/simulation.mjs), [audit and report generator](archive.mjs), [publisher](publish.mjs) and [report workflow](../../.github/workflows/icp-trial.yml)
