# ICP Governance Lab

[![Governance benchmarks](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-bench.yml/badge.svg?branch=main)](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-bench.yml)
[![Offline Docker benchmark](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-container121.yml/badge.svg?branch=main)](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-container121.yml)
[![Phase 129 Lean and Wasm](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-lab129.yml/badge.svg?branch=main)](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-lab129.yml)
[![Phase 128 Lean and Wasm](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-impact128.yml/badge.svg?branch=main)](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-impact128.yml)
[![Phase 127 Lean and Wasm](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-risk127.yml/badge.svg?branch=main)](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-risk127.yml)
[![Timer recovery](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-timer127.yml/badge.svg?branch=main)](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-timer127.yml)

Can a reviewer explain and verify an Internet Computer proposal before the Network Nervous System (NNS) decides it? SSGI is testing whether independent AI reviewers could eventually replace stake-weighted governance and end governance staking. Today the Lab provides **one advisory reviewer with no voting power**.

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/) · [90-day comparison](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Phase 120 readiness review](governor/ensemble120/STATUS.md) · [Handover requirements](MISSION.md) · [Contribute](CONTRIBUTING.md)

<!-- phase-index -->
[**All phases 1–129**](CHANGELOG.md) · [Phase 129](governor/reader129/) · [Phase 128](governor/impact128/) · [Phase 127](governor/risk127/) · [Phase 126](governor/scale126/) · [Phase 125](governor/watch125/) · [Phase 124](governor/rebuild124/) · [Phase 123](governor/trace123/) · [Phase 122](governor/blind122/) · [Phase 121](governor/reason121/) · [Phase 120](governor/ensemble120/)
<!-- /phase-index -->

## Phase 129 · Matching notes to changes

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?reader129) · [Results](governor/reader129/) · [Reproduce or supply a challenge](benchmarks/v10/) · [Protocol](benchmarks/v10/PROTOCOL.md)

**The new reader found 40 swapped notes in 46 reviews on the harder NNS test**, up from 31 and level with word overlap. On 87 later Git changes, it flagged 30 swaps in 43 reviews. The trained text matcher flagged 28. Different tie orderings could reverse that lead. Neither advancement criterion passed.

In a separate historical replay, 109 of 173 upgrades were followed by a different program on the same canister within 14 days. Using that canister’s own history predicted replacement better than adding word coverage. The live reviewer and forecasts stayed unchanged.

## Phase 128 · Code changes and payments

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?impact128) · [Results](governor/impact128/) · [Reproduction](benchmarks/v9/) · [Protocol](benchmarks/v9/PROTOCOL.md)

A provider list kept its size while swapping one name for another. The NNS corrected the list 17 hours and 46 minutes before the first affected payout. All 615 payments we checked matched the ledger. Keeping the earlier list would have shifted more than 18,000 ICP in each direction, with an estimated net increase of 828.29–828.30 ICP.

Six program upgrades kept identical service definitions. All 20 isolated upstream tests passed, and three failed when we restored earlier behavior. One configured subnet left actual SNS rotation unresolved. On 92 historical note pairs with 46 review slots, word overlap found 43 simulated swaps and the frozen reader found 39. The reader stays advisory.

## Phase 127 · Checking release notes

[Explore the evidence](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?risk127) · [Results](governor/risk127/) · [Implementation audit](governor/risk127/AUDIT.md) · [Reproduce](benchmarks/v8/) · [Hourly checks](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?watch125)

**Can an AI reviewer spot a release note borrowed from another upgrade?** Given 16 review slots, the reader found 14 simulated swaps and flagged two originals. Word overlap found 13 and flagged three. Across all 33 pairs, word overlap ranked more swaps correctly and did better on the harder same-canister test. The reader stays advisory.

**Two proposals asked for the same SNS Root program.** [#137919](https://dashboard.internetcomputer.org/proposal/137919) carried an older Governance program. [#137920](https://dashboard.internetcomputer.org/proposal/137920) matched the [clean Root build](governor/rebuild124/). Phase 125 reproduced eight more filings across six components. All ten proposals were already closed.

[Hourly checks](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-watch125.yml) now look for eligible open filings. The opening scan found none. A timely result requires public evidence followed by a fresh observation of the same proposal still open.

**Training can now resume mid-update in PocketIC.** The [6,844-byte split Wasm trainer](https://github.com/adecker-web/icp-governance-lab/actions/runs/53334149328) recovered after five upgrades per precision. With eight-bit output rows the measured peak fell from 8,941,080 to 4,769,068 instructions. Total measured work rose 5.4% before checkpoint writes. This test trained 2,328 weights.

## What the evidence shows

| Question | Finding | Limits |
| --- | --- | --- |
| How large a model fit a single training call? | [555,263,128 parameters](reports/scaling.csv) completed two single-example updates. | The next width hit the instruction limit. Splitting the work reached [1,026,480,000](governor/scale126/measurements.json) in a simulator. Both are capacity tests. |
| Did the small Transformer anticipate decisions? | [70 of 108](reports/evaluation.json) for a 163,968-parameter model. Naive Bayes got 73. | Predicting the vote cannot establish that the decision benefits ICP. |
| Do technical checks help? | [Gen 2](governor/integrated68/) got 42/124 alone, 101/124 with checks and 104/124 using rules alone. | The combined reviewer made 8 unsafe approvals, down from 20 with rules alone. |
| Can it verify a change? | [98 field predictions](governor/proof112/) matched recorded writes. Another 111 lacked direct evidence. | A field match covers one effect. Motions require [separate policy review](governor/policy113/). |
| Did the release forecasts improve? | [Phase 110](governor/dissent110/) lowered Brier loss from 0.08941 to 0.07764 against Phase 108. | The 46 comparisons came from just 23 historical releases. Lower is better. |

[![Accuracy, unsafe approvals and missed valid requests on 124 simulated decisions](governor/watch125/benchmark.svg)](governor/watch125/TRAINING.md)

The original reviewer is the first-generation comparison on this task. The Phase 125 veto stopped all eight earlier unsafe approvals on replay and delayed four more valid requests. Phase 69 without its learned alert still got five more decisions right at the same safety and coverage counts.

## How the parts fit

~~~mermaid
flowchart TD
  N["Public NNS filings"] --> O["Trial observer with fixed rules"]
  O --> J["Time-stamped recommendations"]
  N --> L["Research reader suggests an action type"]
  L --> V["Deterministic field and evidence checks"]
  R["Registry, ledger and source records"] --> V
  R --> F["Forecast and economic experiments"]
  V --> A["Advisory findings or deferral"]
  F --> C["Certified Training Lab records"]
  A --> D["Read-only dashboard"]
  J --> D
  C --> D
~~~

The diagram separates the live trial from research replays. C++ and WebAssembly run model experiments. Motoko canisters compute and expose results. Local tools rebuild them, and Lean checks specific mathematical properties. The [proposed reviewer panel](MISSION.md) would require independent operators. SSGI's seven departments share one controller.

## Quickstart

Run all eight frozen editions offline with Make, Node 24 and Python 3.12. Add GCC 14 and Zig 0.14.1 for `make bench-native`.

~~~sh
make bench
~~~

Or build a Linux container from the repository root and run the C++ and Wasm checks offline.

~~~sh
docker build -t governance-bench . && docker run --rm --network none governance-bench
~~~

[Historical suite](benchmarks/v1/) · [Claim tests](benchmarks/v2/) · [Action tests](benchmarks/v3/) · [Software traces](benchmarks/v4/) · [Source checks](benchmarks/v5/) · [Hourly verification](benchmarks/v6/) · [Scale and safety](benchmarks/v7/) · [Release notes](benchmarks/v8/) · [Independent reviewer guide](CONTRIBUTING.md) · [Lean and Motoko reproduction](governor/rebuild124/#reproduce-and-challenge)

The badges show the latest applicable workflow runs on main. A passing test reproduces the known errors too.

## Project guide

- [Observer, policy and deployment instructions](governor/) · [First 208 reviews](governor/reports/initial-reviews.csv) · [Trial protocol](governor/trial/PROTOCOL.md)
- [Language model training](governor/gen51/) · [Formal verification](governor/formal43/) · [Control and recovery tests](governor/integrated68/)
- [Prediction ledger](governor/forecast63/) · [Staking exit scenarios](governor/behavior117/) · [Economics](governor/economics/)

## Reproduce the trial

The [original C++ experiment and commands](CHANGELOG.md#reproduce-the-trial) preserve its toolchain, measurements and [related work](CHANGELOG.md#related-work). For the ongoing 90-day study, use the [weekly publication method](governor/trial/).

## License

[MIT](LICENSE) covers the code and original documentation. Public proposal texts and referenced third-party materials remain with their respective authors.
