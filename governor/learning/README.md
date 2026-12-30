# Phase 17 · Continuous learning from verified outcomes

[Eleven-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?learning) · [Inspect a forecast](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?learning#forecast17) · [Study protocol](PROTOCOL.md) · [Opening results](reports/opening.md) · [Audit data](reports/opening.json) · [Weekly reports](reports/)

Phase 17 asks whether results from earlier releases can improve the next seven-day rollback forecast. A separate SSGI canister updates its probability estimates as verified outcomes arrive. The ten earlier methods, the existing language model and the original 90-day trial keep their existing parameters.

The learner starts empty. Each new forecast starts from Phase 16's probability. The learner looks for previously verified outcomes in the same risk group, counts each release once and records the inputs before the decision. Its public interface supports inspection only. The canister can neither vote nor accept a training label from a user.

## Opening results

| Historical replay | Brier score ↓ | Reversed stages caught | Missed | False alarms |
|---|---:|---:|---:|---:|
| Phase 16 · Peer-reviewed governors | 0.02932956 | 2 | 0 | 0 |
| Phase 17 · Continuous learning | 0.02926359 | 2 | 0 | 0 |

The replay used 58 stages across 13 releases. Both reversals belonged to one incident. The learner lowered 50 estimates on stages without a reversal. The other eight estimates stayed unchanged. All alert decisions stayed the same. The small improvement in probability accuracy does not show that the learner can detect more incidents.

For [stage 145764](https://dashboard.internetcomputer.org/proposal/145764), Phase 16 estimated a 1.34% rollback probability. Ten earlier releases in the routine group had completed follow-up without a reversal. Applying the fixed rule reduced the estimate to 0.89%. The [dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?learning#forecast17) lists the ten source IDs. Historical outcomes never enter the live model.

## Verify the results

Use Node 24 in the governor directory. After installation, the first set of checks reads the public archive and requires no wallet.

```sh
npm ci --ignore-scripts
node tests/learning.mjs
node tests/learning-ui.mjs
node learning/publish.mjs --offline
```

Compare the IC receipts, the on-chain reconstruction of every historical forecast and the live dashboard against the client implementation.

```sh
node tests/learner-live.mjs
node tests/learning-ui.mjs --live
node learning/publish.mjs --check
```

To build the learner, follow the [project toolchain instructions](../README.md#reproduce-the-release) and set CORE to the Motoko core source directory. The observer addresses are public inputs to the build.

```sh
export PREDICT_ID=qc7qk-2qaaa-aaack-qaama-cai
export EVIDENCE_ID=qm55c-baaaa-aaack-qaana-cai
export REGRESSION_ID=qqzht-waaaa-aaack-qaapa-cai
export COUNCIL_ID=utkob-6qaaa-aaack-qaaua-cai
export LEARNER_ID=uuliv-tiaaa-aaack-qaauq-cai
make test17
```

Run `make replay17` on Linux x86-64 with local sockets available. The [integration workflow](../../.github/workflows/icp-learner-test.yml) builds the production module, then uses a separate local copy with fixture addresses. In PocketIC it waits for seven simulated days, withholds an update while the feed has a backlog, accepts the outcome once and verifies a later forecast changed from 1.40% to 1.33%. The earlier forecast stays at 1.40%. The test has read-only repository permissions. Its output cannot affect live scores.

With all earlier service IDs and build dependencies configured, `make verify17` compares 27 installed modules and the public dashboard assets against local bundles. Independent deployments need fresh identifiers and [verification pins](api.mjs).

## Source

- [Observer and journal](Learner.mo), [learning rule](Model.mo), [isolated replay](Replay.mo), [build](build.py) and [Candid interface](learner.did)
- [Independent calculation](model.mjs), [outcome checks](score.mjs), [metrics](metrics.mjs) and [certificate verification](api.mjs)
- [Execution times](times.json), [extraction](times.py), [chronological replay](history.mjs), [scoring tests](../tests/learning.mjs) and [integration test](../tests/learner-local.mjs)
- [Dashboard](../ui/learning.mjs), [report generator](archive.mjs), [publisher](publish.mjs) and [reporting workflow](../../.github/workflows/icp-trial.yml)
