# ICP Governance Lab

[![Governance benchmarks](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-bench.yml/badge.svg?branch=main)](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-bench.yml)
[![Offline Docker benchmark](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-container121.yml/badge.svg?branch=main)](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-container121.yml)
[![Phase 123 Lean and Wasm](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-trace123.yml/badge.svg?branch=main)](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-trace123.yml)

Can a reviewer explain and verify an Internet Computer proposal before the Network Nervous System (NNS) decides it? SSGI is testing whether independent AI reviewers could eventually replace stake-weighted governance and end governance staking. Today the Lab provides **one advisory reviewer with no voting power**.

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/) · [90-day comparison](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Phase 120 readiness review](governor/ensemble120/STATUS.md) · [Handover requirements](MISSION.md) · [Contribute](CONTRIBUTING.md)

<!-- phase-index -->
[**All phases 1–123**](CHANGELOG.md) · [Phase 123](governor/trace123/) · [Phase 122](governor/blind122/) · [Phase 121](governor/reason121/) · [Phase 120](governor/ensemble120/)
<!-- /phase-index -->

## Phase 123 · From proposal to running code

[Inspect the two files](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trace123) · [Methods and results](governor/trace123/) · [Reproduce the test](benchmarks/v4/) · [Phase 122 title tests](governor/blind122/) · [January forecasts](governor/ensemble120/)

Two NNS filings requested the same SNS Root release. [#137919](https://dashboard.internetcomputer.org/proposal/137919) contained an earlier Governance binary and was rejected. [#137920](https://dashboard.internetcomputer.org/proposal/137920) matched the Root release and executed. The retrospective audit checked 73 software filings. Direct NNS bytes and publisher files agreed on 49, conflicted on one and lacked a direct NNS payload for 23. The release check was added after spotting a repeated digest.

## What the evidence shows

| Question | Finding | Limits |
| --- | --- | --- |
| How large a model fit the trainer? | [555,263,128 parameters](reports/scaling.csv) completed two single-example updates. | The next width hit the per-message instruction limit on this workload. Training a useful model at that size remains untested. |
| Did the small Transformer anticipate decisions? | [70 of 108](reports/evaluation.json) for a 163,968-parameter model. Naive Bayes got 73. | Predicting the vote cannot establish that the decision benefits ICP. |
| Do technical checks help? | [Gen 2](governor/integrated68/) got 42/124 alone, 101/124 with checks and 104/124 using rules alone. | The combined reviewer made 8 unsafe approvals, down from 20 with rules alone. |
| Can it verify a change? | [98 field predictions](governor/proof112/) matched recorded writes. Another 111 lacked direct evidence. | A field match covers one effect. Motions require [separate policy review](governor/policy113/). |
| Did the release forecasts improve? | [Phase 110](governor/dissent110/) lowered Brier loss from 0.08941 to 0.07764 against Phase 108. | The 46 comparisons came from just 23 historical releases. Lower is better. |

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

Run all four frozen editions offline with Make, Node 24 and Python 3.12. Add GCC 14 and Zig 0.14.1 for `make bench-native`.

~~~sh
make bench
~~~

Or build a Linux container from the repository root and run the C++ and Wasm checks offline.

~~~sh
docker build -t governance-bench . && docker run --rm --network none governance-bench
~~~

[Historical suite](benchmarks/v1/) · [Claim tests](benchmarks/v2/) · [Action tests](benchmarks/v3/) · [Software traces](benchmarks/v4/) · [Independent reviewer guide](CONTRIBUTING.md) · [Lean and Motoko reproduction](governor/trace123/#reproduce-and-challenge)

The badges show the latest applicable workflow runs on main. A passing test reproduces the known errors too.

## Project guide

- [Observer, policy and deployment instructions](governor/) · [First 208 reviews](governor/reports/initial-reviews.csv) · [Trial protocol](governor/trial/PROTOCOL.md)
- [Language model training](governor/gen51/) · [Formal verification](governor/formal43/) · [Control and recovery tests](governor/integrated68/)
- [Prediction ledger](governor/forecast63/) · [Staking exit scenarios](governor/behavior117/) · [Economics](governor/economics/)

## Reproduce the trial

The [original C++ experiment and commands](CHANGELOG.md#reproduce-the-trial) preserve its toolchain, measurements and [related work](CHANGELOG.md#related-work). For the ongoing 90-day study, use the [weekly publication method](governor/trial/).

## License

[MIT](LICENSE) covers the code and original documentation. Public proposal texts and referenced third-party materials remain with their respective authors.
