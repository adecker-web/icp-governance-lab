# Phase 15 · State-aware upgrade tests

[Nine-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?stateful) · [Protocol](PROTOCOL.md) · [Test design](DESIGN.md) · [Opening results](reports/opening.md) · [Certified records](reports/opening.json) · [Weekly reports](reports/)

A specialized decision layer reads ICP release notes and selects a sequence of operations to test application state across an upgrade. The model and a fixed control both write a stored value, fire a timer and update a record before upgrading. This lets us separate the benefit of preparing state from the benefit of choosing the order.

SSGI's Standard Cloud Engine runs the language model, observer, evidence journal and dashboard. GitHub Actions runs a small C++ app on isolated PocketIC versions. Phase 15 is advisory. It has no vote and leaves the original 90-day trial intact.

## Findings at launch

| Method | Known losses detected | Order-dependent losses detected | Alerts on 18 unchanged cases |
|---|---:|---:|---:|
| Phase 14 AI | 19 / 39 | 1 / 18 | 0 |
| Phase 14 fixed | 24 / 39 | 2 / 18 | 0 |
| Phase 15 AI | 39 / 39 | 3 / 18 | 0 |
| Phase 15 fixed | 39 / 39 | 3 / 18 | 0 |

Preparing all three fields improved both methods. The [18 unseen briefs](holdout.json) exposed a limitation. The model chose the intended write pair in 3 cases, the stress order in 3 and the workload size in all 18. It caught cases 7, 13 and 17. The fixed control caught cases 10, 11 and 12. Using both would cover 6 cases at twice the test budget. The model alone showed no advantage over its control.

The known-loss test reuses three faults across 13 release inputs. The order-dependent test reuses six ordered pairs. All measurements from the [Phase 14](../adaptive/challenge.json) and [Phase 15](challenge.json) synthetic challenges are excluded from live scoring.

The separate [historical replay](observations.json) ran 156 fresh sequences across 13 version pairs and 14 runtimes. Across 58 rollout stages, Phases 12 through 15 all identified two reversed stages from one incident with zero false alarms. Both warnings originated in Phase 12. We found no new regressions or evidence of advance warning in this replay.

## Verify the study

Run these commands from the governor directory with Node 24. The first three checks following installation use the public archives and require no wallet.

```sh
npm ci --ignore-scripts
node tests/stateful.mjs
node tests/stateful-ui.mjs
node stateful/publish.mjs --offline
```

Compare the published records with SSGI and check the live queue.

```sh
node tests/stateful-ui.mjs --live
node stateful/publish.mjs --check
node stateful/queue.mjs
```

Reproduce the historical and synthetic measurements using Linux x86-64, Python 3, Zig 0.13.0 and local sockets. The runner fetches version-pinned PocketIC binaries. The final command also processes any pending elections locally.

```sh
python3 adaptive/fixture.py
node stateful/historical.mjs
node stateful/challenge.mjs
node stateful/run.mjs --verify-example
```

To rebuild the service, use the [project toolchain](../README.md#reproduce-the-release) with the Motoko core source path in `CORE`. The reference fit used GCC 14.2, NumPy 2.3.5, one BLAS thread and a [pinned SmolLM2-135M-Instruct checkpoint](../specialist/pack.py). The repository contains the training source and synthetic lessons. Fitting generates the adapter locally and checks its SHA-256 digest before compiling. The adapter and model binaries are omitted from Git.

```sh
export STATEFUL_ID=vxhbt-hqaaa-aaack-qaasa-cai
export REASONER_ID=vqghh-kiaaa-aaack-qaasq-cai
export DIFFERENTIAL_ID=vld3c-qqaaa-aaack-qaaqa-cai
export ADAPTIVE_ID=vfbwk-laaaa-aaack-qaara-cai
make test15
make replay15
```

The [module pins](api.mjs) identify the deployed worker and observer. With all earlier service IDs configured, `make verify15` compares 23 installed modules and the public dashboard assets with their local bundles. Independent deployments need fresh addresses and verification pins. The [empty observer](Reserve.mo) reserves the address authorized to call the model.

## Source

- [Observer](Stateful.mo), [packet validator](Runtime.mo), [public measurement reader](Network.mo), [Candid interface](stateful.did) and [IC certificate verification](api.mjs)
- [Synthetic lessons](lessons.py), [training](train.py), [decoder](../specialist/language.cpp), [predictions](replay.csv), [release inputs](../adaptive/pairs.json) and [generator](plan.mjs)
- [Application](../adaptive/workloads.cpp), [execution](../adaptive/execute.mjs), [four-way challenge](challenge.mjs), [control checks](controls.mjs) and [release runner](run.mjs)
- [Scoring](score.mjs), [metrics](metrics.mjs), [reports](reports/) and [dashboard](../ui/stateful.mjs)
