# Phase 11 · Rollback predictor

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?rollback) · [Protocol](PROTOCOL.md) · [Reports](reports/) · [Opening receipts](reports/opening.json)

Does language inference improve the prediction of a subsequent rollback after checking both the registry and source compatibility? The public dashboard follows five forecasts on the same Standard Engine stages. A separate control runs the same source checks and deployment counts without the new language step.

## Historical reconstruction

| Method | Brier ↓ | Reversed stages caught | False alarms |
|---|---:|---:|---:|
| A · Historical rate | 0.03340782 | 0/2 | 0 |
| B · Phase 9 | 0.03360607 | 0/2 | 0 |
| C · Registry checks | 0.03362940 | 0/2 | 0 |
| D · Registry + LLM | 0.03362940 | 0/2 | 0 |
| E · Rollback predictor | 0.02945068 | 2/2 | 5 |
| Control · Same evidence without the LLM | 0.03096981 | 2/2 | 0 |

**One incident, 13 versions and 58 stages.** The historical release that motivated this design is part of the replay. The additional language review improved 36 estimates and worsened five. Its five false alarms all involved the rollout beginning at [#144218](https://dashboard.internetcomputer.org/proposal/144218). The source checks alone produced both useful alerts. These results cannot establish that language inference improves future alerts.

The candidate [configuration](https://github.com/dfinity/ic/blob/f80a8c35b50d6b155be5ba3a8803f68162d5c52a/rs/config/src/embedders.rs) introduced a ceiling of 1,100 exports. The base [release proposal](https://dashboard.internetcomputer.org/proposal/144946) included the change. Both [20%](https://dashboard.internetcomputer.org/proposal/144962) and [40%](https://dashboard.internetcomputer.org/proposal/144973) stages were reversed by [#144987](https://dashboard.internetcomputer.org/proposal/144987). The subsequent [developer discussion](https://forum.dfinity.org/t/76638) and [revert](https://github.com/dfinity/ic/commit/8aa8519624f131c98ce87f51d04fdd4937b1d959) explain the problem. Neither supplied the earlier-stage text. The on-engine demonstrations replay stored evidence, with a separate live source probe of the historical revision.

## Run the checks

From the governor directory with Node 24, the archived comparison is reproducible without a wallet.

```sh
npm ci --ignore-scripts
node tests/rollback.mjs
node tests/rollback-ui.mjs
node rollback/publish.mjs --offline
```

Read the current public journals and check their module hashes and certificates with the following commands.

```sh
node tests/rollback-ui.mjs --live
node rollback/publish.mjs --check
```

Use the [earlier toolchain](../evidence/README.md) and public service addresses for a binary reproduction. The existing model preparation pins the tokenizer and model weights. Rebuild or refit the separate output layer with the following commands.

```sh
export ROLLBACK_ID=q63k3-nqaaa-aaack-qaaoa-cai
export SCOUT_ID=qz2mp-aiaaa-aaack-qaaoq-cai
export EVIDENCE_ID=qm55c-baaaa-aaack-qaana-cai
export READER_ID=ql43w-myaaa-aaack-qaanq-cai
make test11
make refit11
make replay11
node tests/scout.mjs --all
```

To independently reconstruct inputs, run `python3 predict/corpus.py`, `python3 rollback/sources.py` and `python3 rollback/extract.py`. Cached files stay under build. The scripts check the public extracts for changes. The [NNS records](packets.json), [source digests](limits.json), [lessons](lessons.py), [training code](train.py), [adapter](adapter.csv), [native predictions](replay.csv), [Motoko observer](Rollback.mo), [source parser](Signal.mo), [feed readers](Feeds.mo), [certificate verifier](api.mjs), [scoring](score.mjs), [dashboard](../ui/rollback.mjs) and [weekly publisher](publish.mjs) are public. The [C++ inference engine](../specialist/language.cpp) is shared with earlier phases.

Run `make verify11` with all predecessor addresses to verify all 15 modules and the served dashboard against local bundles. For a new independent deployment reserve an observer address with [Reserve.mo](Reserve.mo), build the worker bound to it, then build the observer against the worker and your Phase 10 deployment. Update the observation dates, fit identifiers and verifier pins for a new trial. No controller secrets or deployment mappings are part of the public source.

Project code uses the [MIT license](../../LICENSE). Model and tokenizer retain [Apache 2.0](../specialist/Apache-2.0.txt) and the [notice](../specialist/NOTICE). The SHA-2 package retains its [license](https://github.com/research-ag/sha2/tree/687e63d39282b8efdaf118599b7b98d28c47351e).
