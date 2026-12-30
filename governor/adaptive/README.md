# Phase 14 · Adaptive AI test generation

[Eight-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?adaptive) · [Protocol](PROTOCOL.md) · [Opening results](reports/opening.md) · [Certified records](reports/opening.json) · [Weekly reports](reports/)

SSGI's read-only observer reviews two change descriptions for each eligible election. A dedicated 134.5M-parameter SmolLM2 model chooses the actions to emphasize, when to upgrade a test application, and the workload size. A bounded generator turns those choices into a nine-step test and a matched control. The application carries state across steps. Each response affects the next input.

The model, observer, evidence journal and dashboard run on SSGI's Standard Cloud Engine. GitHub Actions runs the isolated C++ application on version-specific PocketIC builds. The original 90-day trial keeps its data, dates and scoring. None of these components can vote.

## What we measured

The [historical replay](observations.json) covered 58 rollout stages, 13 version pairs, 14 runtimes, 12 distinct action orders and 156 fresh sequence runs. Phase 14 matched Phases 12 and 13. All three flagged the same two reversed stages from one incident with no false alarms. No generated sequence revealed an additional regression. Historical results are excluded from live scores.

In a separate [synthetic challenge](challenge.json), the AI order caught 19 of 39 planted cases and the fixed order caught 24. Both stayed clear on all 13 unchanged cases. The 39 cases reuse three types of data loss. These tests demonstrate coverage limits and cannot establish performance on real releases.

## Reproduce the comparison

Run in the governor directory with Node 24 and npm. The first three checks use the archived certificates and measurements. No wallet or deployment access is needed.

```sh
npm ci --ignore-scripts
node tests/adaptive.mjs
node tests/adaptive-ui.mjs
node adaptive/publish.mjs --offline
```

Check the current modules, receipts and pending workload queue with anonymous public queries.

```sh
node tests/adaptive-ui.mjs --live
node adaptive/queue.mjs
node adaptive/publish.mjs --check
```

On Linux x86-64 with local sockets available, use Zig 0.13.0 and Python 3 to rebuild the test application. The historical runner downloads 14 compressed PocketIC binaries, verifies their [digests](../differential/digests.json), and checks the results against the public archive. The challenge uses the same runner with four local app variants. The final command verifies election 144738 and writes any pending packets locally.

```sh
python3 adaptive/fixture.py
node adaptive/historical.mjs
node adaptive/challenge.mjs
node adaptive/run.mjs --verify-example
```

Build the model and observer with the [project toolchain](../README.md#reproduce-the-release), NumPy, the [specialist build](../specialist/pack.py), and the Motoko core source directory in `CORE`. The model uses a frozen 4-bit decoder and a fitted output adapter. The refit and native replay check the published files for exact agreement.

```sh
export ADAPTIVE_ID=vfbwk-laaaa-aaack-qaara-cai
export COMPOSER_ID=vcaq6-gyaaa-aaack-qaarq-cai
export DIFFERENTIAL_ID=vld3c-qqaaa-aaack-qaaqa-cai
make test14
make refit14
make replay14
```

With all prior service IDs configured, `make verify14` checks 21 installed modules and the public assets against local bundles. To check the input selection from source, refresh the [Phase 9](../predict/) and [Phase 11](../rollback/) data caches, then run `python3 differential/extract.py` followed by `python3 adaptive/extract.py`. To start a separate study use new addresses, independent timing and fresh verification pins. Reserve the observer address with [Reserve.mo](Reserve.mo) before building its caller-restricted worker.

## Public implementation

- [Election observer](Adaptive.mo), [measurement reader](Network.mo), [validation rules](Runtime.mo), [Candid](adaptive.did) and [IC verification](api.mjs)
- [Training examples](lessons.py), [training](train.py), [adapter](adapter.csv), [language model](../specialist/language.cpp), [native outputs](replay.csv), [election inputs](pairs.json) and [sequence generator](plan.mjs)
- [Test application](workloads.cpp), [runner](execute.mjs), [measurement checks](compare.mjs), [challenge](challenge.mjs), [controls](controls.mjs) and [real-time queue](queue.mjs)
- [Eligibility](score.mjs), [metrics](metrics.mjs), [offline calibration](learning.mjs), [reports](archive.mjs), [dashboard](../ui/adaptive.mjs) and [tests](../tests/adaptive.mjs)
- [Historical workflow](../../.github/workflows/icp-adaptive-replay.yml), [synthetic tests](../../.github/workflows/icp-adaptive-challenge.yml), [new release tests](../../.github/workflows/icp-adaptive-pairs.yml) and [weekly comparisons](../../.github/workflows/icp-trial.yml)

Project code uses the [MIT license](../../LICENSE). The base model and tokenizer retain [Apache 2.0](../specialist/Apache-2.0.txt) and their [notice](../specialist/NOTICE). PocketIC and the [Motoko SHA-2 package](https://github.com/research-ag/sha2/tree/687e63d39282b8efdaf118599b7b98d28c47351e) retain their own licenses.
