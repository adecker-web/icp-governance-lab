# ICP Governance Lab

Can a reviewer explain and verify an Internet Computer proposal before the Network Nervous System (NNS) decides it? SSGI is testing whether independent AI reviewers could eventually replace stake-weighted governance and end governance staking. Today the Lab provides **one advisory reviewer with no voting power**.

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/) · [90-day comparison](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Training and readiness](governor/ensemble120/STATUS.md) · [Handover requirements](MISSION.md) · [Phases 1–119](CHANGELOG.md)

## Phase 120 · Can five forecasts beat one?

[Compare forecasts](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?ensemble120) · [January CSV](governor/ensemble120/forecasts.csv) · [Methods and limitations](governor/ensemble120/) · [Certified record](governor/ensemble120/opening.json)

The Lab combined five estimates for six holder and provider measures over 7, 14 and 28 days. The blend had lower historical mean absolute error than Phase 118 in 10 of 18 comparisons. A simple median beat the blend in 10. **Phase 118 remains the reference.** The dashboard scores the three fixed forecast sets against the same observations on demand from January 10, 17 and 31, 2027 UTC.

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

From the repository root with Node 24, Python 3.12 and Make, run the frozen examples offline.

~~~sh
make bench
~~~

Add GCC 14 and Zig 0.14.1 for `make bench-native`. See the [versioned benchmark suite](benchmarks/v1/) for scope and the [Training Lab instructions](governor/ensemble120/README.md#reproduce-the-results) for the full canister build. A passing run reproduces published mistakes as well as successes.

## Project guide

- [Observer, policy and deployment instructions](governor/) · [First 208 reviews](governor/reports/initial-reviews.csv) · [Trial protocol](governor/trial/PROTOCOL.md)
- [Language model training](governor/gen51/) · [Formal verification](governor/formal43/) · [Control and recovery tests](governor/integrated68/)
- [Prediction ledger](governor/forecast63/) · [Staking exit scenarios](governor/behavior117/) · [Economics](governor/economics/)

## Reproduce the trial

The [original C++ experiment and commands](CHANGELOG.md#reproduce-the-trial) preserve its toolchain, measurements and [related work](CHANGELOG.md#related-work). For the ongoing 90-day study, use the [weekly publication method](governor/trial/).

## License

[MIT](LICENSE) covers the code and original documentation. Public proposal texts and referenced third-party materials remain with their respective authors.
