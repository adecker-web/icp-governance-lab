# Phase 7 · Upgrade forecasts

[Public dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rapid) · [Study rules](PROTOCOL.md) · [Weekly reports](reports/) · [Archived certificates](reports/opening.json) · [Historical predictions](replay.csv)

Two new canisters on the SSGI engine run alongside the earlier experiments. They can observe proposals, simulate one family of transitions and issue timestamped forecasts. They cannot vote, change staking or execute an upgrade. No wallet is required for readers.

## First result

On the 62 historical Standard Engine actions from [Phase 6](../impact/replay.csv), the frozen Phase 7 model was far too quick to raise alarms.

| Historical result | Registry rule | Model |
|---|---:|---:|
| Warnings on failed actions | 2 of 2 | 2 of 2 |
| Warnings on executed actions | 0 of 60 | 54 of 60 |
| Compatible and executed | 59 | 5 |
| Missing baseline, abstained | 1 | 1 |

The local replay used the installed model's Wasm bytes, each public title, and a reconstruction of the previous successful transition. The three on-engine replays matched the local output. [#144987](https://dashboard.internetcomputer.org/proposal/144987) rolled back the same release pair to 0%. The rule allowed it. The model flagged it. The proposal executed. The model also flagged the failures [#144977](https://dashboard.internetcomputer.org/proposal/144977) and [#144991](https://dashboard.internetcomputer.org/proposal/144991). We designed the experiment with knowledge of these cases. Keep live evaluation separate.

## Reproduce

Use the same [toolchain](../README.md) and [Phase 5 dependencies](../specialist/README.md). Run the following from the governor directory. The commands build, replay and read public state. They do not deploy or use an account.

```sh
export CORE=/path/to/motoko-core/src
export MODEL_ID=thllb-hyaaa-aaack-qaahq-cai
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export DASHBOARD_ID=r5xd5-ziaaa-aaack-qaaiq-cai
export LANGUAGE_ID=rtvov-cyaaa-aaack-qaajq-cai
export SPECIALIST_ID=ruuib-paaaa-aaack-qaaja-cai
export RAPID_ID=rgs7y-dqaaa-aaack-qaaka-cai
export ANALYST_ID=rbtzm-oiaaa-aaack-qaakq-cai
npm ci --ignore-scripts
node rapid/publish.mjs --offline
make test7
make verify7
```

The offline audit after dependency installation verifies every saved certificate. The live checks require mainnet access. The historical replay reads the public proposal archive at ic-api.internetcomputer.org. The source comparison retrieves only one Rust file per distinct revision from the official dfinity/ic repository. Unavailable or changed sources are labeled. A byte match is not a complete build, an audit of arbitrary code or proof that the running registry uses that exact source.

| Component | Current public Wasm SHA-256 |
|---|---|
| [Observer](Rapid.mo) | `867b299e1f5db2c3650a970e2b97f73c0c39dd8645637718dd08d5cf56fe5abb` |
| [Language model](../specialist/language.cpp) | `fa1ec5758733e9f3ad967bad9d4c499ad381058d59ffd9b9fc13d23944c65f1f` |

The isolated C++ worker reuses the 134.5M-parameter quantized SmolLM2 decoder. [Training](analyst.py) fits a separate additive output adapter locally on 85 existing examples, 108 synthetic combinations and 3 missing-state examples. The base model was not retrained. Run `make refit7` to compare the fitted coefficients with [adapter.csv](adapter.csv). The deployed model runs inference on SSGI. The model Wasm is 85,053,210 bytes. Local initialized linear memory measured 96,993,280 bytes, or 92.5 MiB. The observer and its journal require additional resources. These measurements are not an engine billing or total memory reading.

The model matched all fields on 32 of 36 synthetic variations using a different title. The underlying combinations were represented in training. The much higher historical false-alarm count shows why these synthetic results cannot be treated as performance on real proposals.

## Architecture and independent use

- [Rules.mo](Rules.mo) decodes the registry and implements the transition. The public [Candid interface](rapid.did) offers a read-only simulator, the paged journal and a data certificate endpoint. The dashboard runs the equivalent [local simulator](core.mjs). It sends no simulated changes to the network.
- [Receipt.mo](Receipt.mo) requests the IC data certificate. [api.mjs](api.mjs) verifies commitments and checks the installed modules. [Source checks](source.mjs) record exact file hashes, the order of the transition branches, four guards and the count of named upstream tests. The upstream tests are inspected as source. The project runs its own tests.
- The [publisher](publish.mjs) uses the existing finite trial scheduler. The data and accompanying markdown are public. No management credentials are used by the workflow.
- For a separate deployment, use `make deps7` and `sh rapid/probe.sh` to build an empty observer with a read-only diagnostic. Create it first on your own engine. Use its public ID as RAPID_ID for `make analyst`. Install the new model, set ANALYST_ID and use `make rapid` to upgrade the observer. Keep each deployment mapping private. Point your own viewer at your own IDs and verified hashes. Use a new study window for a separate trial. Never replace the original study canisters.

Original code is [MIT](../../LICENSE). The upstream model and tokenizer retain [Apache 2.0](../specialist/Apache-2.0.txt) and the [change notice](../specialist/NOTICE). The pinned Motoko SHA-2 dependency retains its [upstream license](https://github.com/research-ag/sha2/tree/687e63d39282b8efdaf118599b7b98d28c47351e).
