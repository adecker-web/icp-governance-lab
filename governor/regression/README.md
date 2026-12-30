# Phase 12 · AI regression testing

[Six-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?regression) · [Protocol](PROTOCOL.md) · [Opening report](reports/opening.md) · [Weekly comparisons](reports/) · [Public interface](regression.did)

Can a language model pick a small set of tests that improves a seven-day rollback forecast? A separate read-only observer and C++ worker on SSGI’s Standard Cloud Engine follow the remaining days of the original trial. They cannot vote, stake or change network configuration.

## What the replay shows

The opening replay covers **58 rollout stages, 13 releases and one rollback incident**. Phase 11 raised seven alarms. Phase 12 retained the two stages that were reversed and moved the five false alarms from a single release to a watchlist. The same compatibility and deployment checks without language inference also caught both stages with zero false alarms. The developers knew the incident when designing these tests. Future rollouts are the independent test.

- At [20% rollout](https://dashboard.internetcomputer.org/proposal/144962) the planner selected total exports. Both configurations accepted 1,099 and 1,100 exports. Only the previous configuration accepted 1,101.
- At [40% rollout](https://dashboard.internetcomputer.org/proposal/144973) the planner missed total exports. The mandatory coverage rule supplied the test. The [same reversal](https://dashboard.internetcomputer.org/proposal/144987) affected both stages.
- The five model warnings beginning with [#144218](https://dashboard.internetcomputer.org/proposal/144218) lacked supporting evidence from the technical checks. The watchlist keeps them available for review. The dashboard measures any future true alerts lost by this rule.

The engine measures changes in six parsed configuration limits using generated WebAssembly fixtures. It does not run entire replica releases or production applications. Nine certified demonstration records allow readers to verify the on-engine path. The remaining historical comparisons use the frozen native replay.

## Reproduce the results

From the governor directory, use Node 24, npm and a C++20 compiler. These checks use the archived data and require no wallet.

```sh
npm ci --ignore-scripts
make build/12/runner
node regression/replay.mjs
node tests/regression.mjs
node tests/regression-ui.mjs
node regression/publish.mjs --offline
```

The following commands read the public canisters, check deployed module hashes, verify receipts and run the fixture checks for current records.

```sh
node tests/regression-ui.mjs --live
node regression/replay.mjs --live
node regression/publish.mjs --check
```

Use the [earlier toolchain](../rollback/README.md) to rebuild the worker and observer. The pinned SmolLM2 weights and tokenizer are prepared by the original specialist build. The public IDs bind the worker to its one caller and the observer to its two dependencies.

```sh
export REGRESSION_ID=qqzht-waaaa-aaack-qaapa-cai
export PLANNER_ID=qxybh-3yaaa-aaack-qaapq-cai
export ROLLBACK_ID=q63k3-nqaaa-aaack-qaaoa-cai
make test12
make refit12
make replay12
node tests/planner.mjs --all
```

The refit and native replay compare their outputs byte for byte with the committed [adapter](adapter.csv) and [results](replay.csv). With the earlier service IDs also set, `make verify12` checks all 17 service modules and the public dashboard assets. The [live verifier](api.mjs) pins both new module hashes. A separate deployment requires its own addresses, dates and verifier pins. To resolve the circular binding, first reserve an observer address with [Reserve.mo](Reserve.mo), then build the worker followed by the observer.

## Implementation

- [Training examples](lessons.py), [fit and compilation](train.py), [shared C++ inference](../specialist/language.cpp) and [test generator](fixtures.hpp)
- [Observer](Regression.mo), [coverage and decision rules](Plan.mo), [source limits](../rollback/limits.json) and [public inputs](../rollback/packets.json)
- [Independent fixture runner](replay.mjs), [V8 verification](isolate.mjs), [matching](score.mjs), [metrics](metrics.mjs) and [candidate calibration](learning.mjs)
- [Dashboard](../ui/regression.mjs), [report generator](publish.mjs) and [GitHub workflow](../../.github/workflows/icp-trial.yml)

Project code uses the [MIT license](../../LICENSE). The model and tokenizer retain [Apache 2.0](../specialist/Apache-2.0.txt) and the [notice](../specialist/NOTICE). The SHA-2 package retains its [license](https://github.com/research-ag/sha2/tree/687e63d39282b8efdaf118599b7b98d28c47351e).
