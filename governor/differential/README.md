# Phase 13 · AI differential testing

[Seven-way dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?differential) · [Protocol](PROTOCOL.md) · [Opening report](reports/opening.md) · [Weekly comparisons](reports/) · [Canister API](differential.did)

SSGI runs the language model, release observer, decision rules, public receipt journal and dashboard on its Standard Cloud Engine. GitHub Actions runs the isolated workload under two version-specific PocketIC executables. Anyone can reproduce the comparison without a wallet. Both new services are separate from the original 90-day experiment. Neither can vote.

**Opening result** — 58 historical rollout stages, 13 pairs, 14 distinct runtimes. The same two warnings as Phase 12 caught both reversed stages of one incident with zero false alarms. The dynamic tests added no warning. The [synthetic controls](challenge.json) check the experiment separately and do not count as ICP discoveries.

## Reproduce the evidence

From the governor directory, use Node 24 and npm. The archived tests do not require any deployment credentials.

```sh
npm ci --ignore-scripts
node tests/differential.mjs
node tests/differential-ui.mjs
node differential/publish.mjs --offline
```

To verify the current public modules, certificates and queue, run the following.

```sh
node tests/differential-ui.mjs --live
node differential/queue.mjs
node differential/publish.mjs --check
```

On Linux x86-64 with Zig 0.13.0 on PATH and local sockets enabled, rebuild the fixture and rerun the archived experiments. The historical replay obtains approximately 750 MB of compressed builds from DFINITY. It checks [pinned digests](digests.json) before use. The first two scripts below need Python 3 and Node 24 respectively. The final command verifies a public demonstration on two exact versions and processes any pending public pairs into the local results folder. It cannot push them to GitHub.

```sh
python3 differential/fixture.py
node differential/historical.mjs
node differential/challenge.mjs
node differential/run.mjs --verify-example
```

To reproduce the planner and observer use the [previous build tools](../regression/README.md) and set the three public addresses below. The original model and tokenizer are pinned by the [specialist build](../specialist/pack.py).

```sh
export DIFFERENTIAL_ID=vld3c-qqaaa-aaack-qaaqa-cai
export DESIGNER_ID=vmc5w-5iaaa-aaack-qaaqq-cai
export REGRESSION_ID=qqzht-waaaa-aaack-qaapa-cai
make test13
make refit13
make replay13
```

With all earlier service IDs set, `make verify13` compares 19 modules and the dashboard to their public deployment. After refreshing the earlier NNS and source caches with `python3 predict/corpus.py` and `python3 rollback/sources.py`, use `python3 differential/extract.py` to check the historical election inputs. A separate deployment needs independent public IDs, trial times and verification pins. Reserve a new observer address first with [Reserve.mo](Reserve.mo), then build its authorized worker and the final observer. Do not reuse an existing journal for another trial.

## Audit trail

- [Release observer](Differential.mo), [external reads](Network.mo), [risk and validation rules](Runtime.mo) and [IC certificate verifier](api.mjs)
- [Synthetic lessons](lessons.py), [training](train.py), [adapter](adapter.csv), [C++ inference](../specialist/language.cpp), [frozen plans](replay.csv) and [election inputs](pairs.json)
- [C++ canister](workloads.cpp), [execution harness](execute.mjs), [paired comparison](compare.mjs), [raw observations](observations.json) and [blinded controls](challenge.mjs)
- [Eligibility](score.mjs), [metrics](metrics.mjs), [report publication](publish.mjs), [dashboard](../ui/differential.mjs) and [tests](../tests/differential.mjs)
- [Historical workflow](../../.github/workflows/icp-runtime-replay.yml), [challenge workflow](../../.github/workflows/icp-runtime-challenge.yml), [election queue](../../.github/workflows/icp-runtime-pairs.yml) and [weekly reports](../../.github/workflows/icp-trial.yml)

The project code uses the [MIT license](../../LICENSE). Model and tokenizer retain [Apache 2.0](../specialist/Apache-2.0.txt) and the [notice](../specialist/NOTICE). PocketIC executables are downloaded separately from DFINITY. Their licensing and that of the [SHA-2 dependency](https://github.com/research-ag/sha2/tree/687e63d39282b8efdaf118599b7b98d28c47351e) are unchanged.
