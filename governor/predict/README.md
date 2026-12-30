# Phase 9 · Predictive AI governor

[Live dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?predict) · [Protocol](PROTOCOL.md) · [Opening replays](reports/opening.md) · [Reports and receipts](reports/) · [Frozen model](model.json)

**Can a governor recognize the risk of a failure or a reversal before the NNS decides?** The new observer and language critic run on SSGI’s Standard Cloud Engine alongside the existing trial. They have no voting, staking or proposal-submission capability. No account is needed to review the study.

### A miss worth studying

The historical replay of [#144973](https://dashboard.internetcomputer.org/proposal/144973) supported advancing the rollout from 20% to 40%. The numerical forecast estimated a 1.54% chance of reversal within seven days. The upgrade executed successfully. About 22.52 hours later [#144987](https://dashboard.internetcomputer.org/proposal/144987) returned the same version pair to 0%. A successful execution and a lasting deployment are separate outcomes. The rollback could have been a prudent recovery.

The earlier language model saw the same normalized input for these two proposals. This critic sees rollout direction, old and requested percentages, elapsed time, relevant history and a selected evidence note. The [eight opening examples](reports/opening.json) use the earlier numerical fit. Their 16 Internet Computer receipts document a replay. No live result includes them.

### What the historical test found

We collected 5,000 consecutive proposal IDs. We split the data by time, trained on earlier actions and evaluated later actions with complete observation periods. Brier scores measure mean squared probability error. Lower is better.

| Seven-day target | Later cases | Events | Model | Pooled baseline |
|---|---:|---:|---:|---:|
| Execution failure after adoption | 1,064 | 3 | 0.00284729 | **0.00281379** |
| Reversal after a forward rollout | 58 | 2 | 0.03360607 | **0.03340782** |

**Both baseline forecasts performed slightly better.** Two reversed stages came from one release pair. We already knew about the incident when designing this test. These results neither establish a predictive advantage nor support giving an AI voting authority. Look at the live scores, the number of independent events and the missing cases before drawing conclusions.

### Components

| Component | Function |
|---|---|
| [Observer](Predict.mo) | Polls NNS proposals, reads the Registry and economic data, records initial forecasts and follows subsequent actions. |
| [Forecast logic](Forecast.mo) | Uses a regularized execution model and a separate smoothed reversal estimate. Keeps the underlying policy, forecast adjustment, critic output and final recommendation distinct. |
| [Language critic](critic.py) | Uses a separate C++ SmolLM2 worker to review evidence without numerical forecasts, vote tallies or policy recommendations in its prompt. Its work may withhold support. |
| [Historical extract](frame.csv) and [fitting code](fit.py) | Reproduce the two frozen fits, temporal comparison, 90-action engine history and earlier failure dates. |
| [Verifier](api.mjs) and [scorer](score.mjs) | Check installed modules, certified times, the forecast lookup and the observed windows. Report forecast accuracy and NNS agreement independently. |
| [Public interface](predict.did) and [dashboard](../ui/predict.mjs) | Anonymous reads, historical examples, case downloads, 7/30/90-day outcomes and daily network metrics. |
| [Publisher](publish.mjs) | Adds cumulative reports after the existing studies in the [GitHub workflow](../../.github/workflows/icp-trial.yml). Checks previous artifacts before writing. |

### Reproduce

Use [the base toolchain](../README.md) and [model prerequisites](../specialist/README.md). Release versions include Node 24, Motoko 2.3.1 with core 2.7.2, Zig 0.13.0, GCC 14.2, NumPy 2.3.5 and ICP CLI 1.11.0. Start in the governor directory. The following commands contain public addresses only and perform no deployment.

```sh
npm ci --ignore-scripts
node tests/predict.mjs
node predict/publish.mjs --offline
OPENBLAS_NUM_THREADS=1 python3 predict/fit.py
export CORE=/path/to/motoko-core/src
export PREDICT_ID=qc7qk-2qaaa-aaack-qaama-cai
export CRITIC_ID=qf6w6-xiaaa-aaack-qaamq-cai
make test9
node tests/predict-ui.mjs --live
node predict/publish.mjs --check
```

The first two Node checks work offline after dependency installation. The fit reproduces the saved probability tables and error scores. The full build downloads pinned upstream model files and the Motoko SHA-2 dependency. To compare all eleven installed modules and four served web assets, also export the nine [earlier public addresses](../hybrid/README.md) and run `make verify9`.

- Run `make refit9` on x86-64 Linux to fit the [8,655 critic coefficients](adapter.csv) from scratch. Native C++ extracts hidden states, Python fits the output layer and the C++ Wasm executes inference on SSGI. The quantized 134,515,008-parameter decoder is frozen. The 85 original cases and 40 engine combinations are authored examples. All 21 synthetic variations matched the rubric in the release test. This measures consistency with that rubric.
- Run `python3 predict/corpus.py` to check the historical extract against the public Dashboard API. The retrieval window is bounded. Live source records can change, so an exact difference stops the check. Public data includes only action features, IDs and event times. The project omits proposer identities, ballots, keys, management mappings and deployment credentials.
- An independent deployment needs a new observer ID. Create [Reserve.mo](Reserve.mo) on your own engine, set PREDICT_ID and build the critic. Install it, set CRITIC_ID and build the observer. Change the observation window, client IDs and verification hashes for the new study. Preserve the existing trial when experimenting.

The critic Wasm is 85,053,210 bytes. A local test measured its initial linear memory at 96,993,280 bytes (92.5 MiB). The journal, earlier studies, replicas and runtime overhead are additional. Both models share one operator. The operator can upgrade the software.

Project code is [MIT](../../LICENSE). The upstream model and tokenizer retain [Apache 2.0](../specialist/Apache-2.0.txt) with the [change notice](../specialist/NOTICE). The pinned SHA-2 package retains its [upstream license](https://github.com/research-ag/sha2/tree/687e63d39282b8efdaf118599b7b98d28c47351e).
