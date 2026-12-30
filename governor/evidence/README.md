# Phase 10 — Evidence-based AI governor

[Live four-way comparison](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?evidence) · [Study protocol](PROTOCOL.md) · [Opening evidence](reports/opening.md) · [Weekly reports](reports/)

**Does adding a language model improve risk estimates after the registry has been checked?** Two additional canisters on SSGI’s Standard Cloud Engine review Standard Engine rollout changes and API boundary node upgrades. The original 90-day trial and the Phase 9 predictor continue on their original canisters. The new deployment has no voting, staking or proposal-submission method.

## Four methods, one set of outcomes

| Method | Failure alerts | Failures caught | Misses | False alarms | Failure Brier ↓ | Rollback Brier ↓ |
|---|---:|---:|---:|---:|---:|---:|
| A · Historical rate | 0 | 0 | 3 | 0 | 0.01052803 | 0.03340782 |
| B · Phase 9 | 1 | 1 | 2 | 0 | 0.01000795 | 0.03360607 |
| C · Registry checks | 3 | 3 | 0 | 0 | 0.00868609 | 0.03362940 |
| D · Registry + LLM | 4 | 3 | 0 | 1 | 0.00869496 | 0.03362940 |

These figures are **exploratory historical replays**. We knew about the failures when designing the checks. Of 1,064 later Phase 9 cases, the same 283 upgrades were eligible for all four failure forecasts. Three failed. Of 58 forward rollout stages, two were reversed by one action. Every method missed both reversals at the 4% warning threshold. The differences are too small and the events too rare to establish an advantage. The dashboard keeps these results separate from new proposals.

- [#145501](https://dashboard.internetcomputer.org/proposal/145501) targeted an API boundary node removed by [#145097](https://dashboard.internetcomputer.org/proposal/145097). An intervening upgrade, [#145228](https://dashboard.internetcomputer.org/proposal/145228), executed **before** removal took effect. Sorting by proposal number alone would miss that distinction.
- [#144977](https://dashboard.internetcomputer.org/proposal/144977) and [#144991](https://dashboard.internetcomputer.org/proposal/144991) conflicted with the previous deployment state. Phase 9 already checked version transitions. C gives these conflicts a separate probability estimate and checks boundary membership too.
- [#144987](https://dashboard.internetcomputer.org/proposal/144987) successfully rolled back a release. D raised the execution-failure estimate from 0.01% to 5.01% and triggered the only extra alert. We retained this error in the results. Reverting a deployment and failing to execute a rollback are different outcomes.

## Public implementation

| File | Purpose |
|---|---|
| [Evidence.mo](Evidence.mo), [Checks10.mo](Checks10.mo) | Bounded NNS scans, direct Registry reads, transition simulation, timestamped decisions and follow-up. |
| [extract.py](extract.py), [actions.csv](actions.csv), [sample.py](sample.py), [fit.json](fit.json) | Historical evidence, links to previous actions, probabilities and cutoffs. |
| [train.py](train.py), [adapter.csv](adapter.csv), [C++ decoder](../specialist/) | Reproduce the separate language reviewer and its learned output layer. |
| [replay.csv](replay.csv), [history.py](history.py), [history.json](history.json) | Native language outputs and reconstructed four-way replay. |
| [api.mjs](api.mjs), [score.mjs](score.mjs), [metrics.mjs](metrics.mjs) | Verify module hashes, IC certificates, timing and common eligibility. |
| [Dashboard](../ui/evidence.mjs), [publisher](publish.mjs), [workflow](../../.github/workflows/icp-trial.yml) | Identical scoring on the public page and in the GitHub reports. |

## Reproduce

Run from the `governor` directory. Node 24 suffices for the archived checks. The offline tests need no wallet. The last two commands read the live deployment anonymously.

```sh
npm ci --ignore-scripts
node tests/evidence.mjs
node evidence/publish.mjs --offline
node tests/evidence-ui.mjs
node tests/evidence-ui.mjs --live
node evidence/publish.mjs --check
```

For the full build install the [Phase 9 prerequisites](../predict/README.md) and [model toolchain](../specialist/README.md). These are public service addresses. No management credentials are needed.

```sh
export CORE=/path/to/motoko-core/src
export EVIDENCE_ID=qm55c-baaaa-aaack-qaana-cai
export READER_ID=ql43w-myaaa-aaack-qaanq-cai
export OPENBLAS_NUM_THREADS=1
python3 evidence/sample.py
python3 evidence/history.py
make test10
make refit10
make replay10
```

The native fit and replay use x86-64 Linux and GCC 14.2. Frozen coefficients allow rebuilding the deployed Wasm without refitting. Run `python3 predict/corpus.py` then `python3 evidence/extract.py` to independently check the public inputs. Both stop on unexpected differences. To check all 13 live modules, also export the [earlier addresses](../hybrid/README.md) plus `PREDICT_ID=qc7qk-2qaaa-aaack-qaama-cai` and `CRITIC_ID=qf6w6-xiaaa-aaack-qaamq-cai`, then run `make verify10`.

For a separate study use your own engine, addresses and observation dates. Install [Reserve.mo](Reserve.mo) first to establish the authorized observer address. Build the reader with that address, install it and build the observer with the new reader address. Pin the new study’s hashes and addresses in its verifier. Never point a reproduction at the existing study’s management mappings.

The project code is [MIT](../../LICENSE). The model and tokenizer retain [Apache 2.0](../specialist/Apache-2.0.txt) and their [notice](../specialist/NOTICE). The SHA-2 dependency keeps its [upstream license](https://github.com/research-ag/sha2/tree/687e63d39282b8efdaf118599b7b98d28c47351e).
