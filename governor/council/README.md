# Phase 16 · Peer-reviewed AI governors

[Ten-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?council) · [Review example](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?council#challenge16) · [Protocol](PROTOCOL.md) · [Original design](DESIGN.md) · [Opening results](reports/opening.md) · [Certified records](reports/opening.json) · [Weekly reports](reports/)

Can two governors find more upgrade failures by reviewing each other's tests? Lexical and Trigram each read the same release descriptions and independently choose an order of operations for a small application. They compare plans, replace duplicate coverage and check each other's execution traces. Each method gets two tests.

The two governors use different compact text classifiers with separate training examples. They share an operator, a vocabulary of operations, and a test harness. SSGI Cloud Engine runs the models and the observer that records the decisions. GitHub Actions runs the application on isolated PocketIC instances. Phase 16 cannot vote or change the original 90-day trial.

## What peer review changed

| Two-test method | Both writes described | Only final write described | Total detections | False alarms on unchanged cases |
|---|---:|---:|---:|---:|
| Fixed orders | 6 / 18 | 2 / 6 | 8 / 24 | 0 / 24 |
| Independent drafts | 18 / 18 | 5 / 6 | 23 / 24 | 0 / 24 |
| After review | 18 / 18 | 6 / 6 | 24 / 24 | 0 / 24 |

The governors chose the same final two writes in 20 of the 24 synthetic cases. Review kept one draft and revised the other in each of those cases. Only case 12 changed the result. Both drafts ended with Record → Store. The revised Trigram test ended with Timer → Store and exposed the planted loss at the upgrade. No previously detected case was lost.

The [24 descriptions](briefs.json) reuse six planted faults on one runtime. When the final write is known, two different orders can cover both possible preceding writes. The experiment rewards coverage by design. [Raw traces](challenge.json) include clean and changed applications. These results cannot establish how well the governors will forecast a real incident.

The [historical replay](observations.json) covered 13 version pairs across 14 runtimes. All 13 pairs already had distinct drafts. Phase 16 matched Phases 12 through 15 on 58 rollout stages. Both warnings came from Phase 12 and concerned one reversal incident. There were no additional detections and no false alarms. Neither historical nor planted cases count toward live performance.

## Verify the results

Run the following from the governor directory with Node 24. After installation these checks use the archived records.

```sh
npm ci --ignore-scripts
node tests/council.mjs
node tests/council-ui.mjs
node council/publish.mjs --offline
```

Read the live canisters, verify the peer reviews and check the queue without a wallet.

```sh
node tests/governors.mjs
node tests/council-ui.mjs --live
node council/publish.mjs --check
node council/queue.mjs
```

To reproduce the measurements, use Linux x86-64, Python 3, Zig 0.13.0 and local sockets. The runner downloads pinned PocketIC binaries. The last command replays election 144738 and processes eligible pending measurements locally.

```sh
python3 adaptive/fixture.py
node council/historical.mjs
node council/challenge.mjs
node council/run.mjs --verify-example
```

To rebuild the three canisters, follow the [project toolchain instructions](../README.md#reproduce-the-release) and set CORE to the Motoko core source directory. The build fits both models from [public examples](lessons.json) and compares their Motoko outputs with the JavaScript implementation.

```sh
export LEXICAL_ID=vzfm3-4aaaa-aaack-qaata-cai
export TRIGRAM_ID=v6ekp-ryaaa-aaack-qaatq-cai
export COUNCIL_ID=utkob-6qaaa-aaack-qaaua-cai
export DIFFERENTIAL_ID=vld3c-qqaaa-aaack-qaaqa-cai
make test16
```

With the earlier service IDs and build dependencies configured, run `make verify16` to compare 26 deployed modules and the public dashboard files against the local bundles. A separate deployment needs its own service addresses and [verification pins](api.mjs).

## Source

- [Model fitting](fit.mjs), [classifier](Classifier.mo), [governor](Governor.mo), [peer review](Pact.mo) and [equivalent JavaScript](plan.mjs)
- [Observer](Council.mo), [packet validation](Runtime.mo), [measurement retrieval](Network.mo), [governor interface](governor.did) and [observer interface](council.did)
- [Test application](../adaptive/workloads.cpp), [execution](../adaptive/execute.mjs), [live workflow](../../.github/workflows/icp-council-pairs.yml), [runner](run.mjs), [challenge](challenge.mjs) and [control checks](controls.mjs)
- [Eligibility](score.mjs), [metrics](metrics.mjs), [reports](reports/), [dashboard](../ui/council.mjs) and [tests](../tests/council.mjs)
