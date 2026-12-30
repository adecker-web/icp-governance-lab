# SSGI · ICP governance language model

[Compare governors](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?compare) · [Public results](reports/) · [Protocol](PROTOCOL.md) · [Original Phase 4 study](../trial/)

This is a limited, read-only proposal reviewer. It runs alongside the frozen Phase 4 policy governor on the SSGI Standard Cloud Engine. It started at 07:10:10 UTC on December 30, 2026. Only new proposals filed after that point are eligible. A missing review, a shared abstention and a directional agreement are three different results.

## How it works

1. The [collector](Collector.mo) reads public NNS pages every three minutes and queues a bounded first observation. It does not call Phase 4. Its decision inputs exclude ballots, proposer, voting power, outcome and Phase 4 advice. It uses the shared [proposal parser](../src/Policy.mo), its own [checks](Checks.mo) and a cache of up to 600 previous release and rollout records.
2. A worker checks the queue every 20 seconds. It sends the title and up to 310 summary characters, plus a short evidence statement, to the [C++ model](language.cpp). The model accepts writes only from that collector. No browser, LLM API, off-chain inference server or operator session is needed. The operator can upgrade the code.
3. SmolLM2 processes up to 100 proposal tokens, 52 evidence tokens and a fixed prompt. It generates three constrained vocabulary tokens for risk, verification priority and stance. Each selected token conditions the next field. The C++ runtime preserves the attention cache between update calls, stopping after a token crosses its per-message instruction budget. The collector records completion time, token count, messages, instructions, evidence references, stance and safeguarded call.
4. The decision gate permits support only for a narrow, verified continuation. It requires three earlier peer executions at least two hours before filing, an executed election and matching identifiers. Execution timestamps cannot establish continuous healthy operation. A reject requires a conflicting title or explicit fingerprint. An insufficient score margin or an out-of-scope decision becomes an abstention. The margin uses logit differences and has no probability interpretation.
5. The [dashboard](../ui/compare.mjs) and [weekly workflow](../../.github/workflows/icp-trial.yml) join by ID only after the model records its call. Both use [pairs.mjs](pairs.mjs). The original reports publish first. Closed-week views use the historical cutoff. Cumulative results include later outcomes through April 6, 2027. After the study, scheduled reports stop. The collector stops enrolling and processing cases at the original cutoff. Stored records and the installed model remain on the engine.

## What is trained

The base is [HuggingFaceTB/SmolLM2-135M-Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct/tree/12fd25f77366fa6b3b4b768ec3050bf629380bac), a 134,515,008-parameter decoder with 30 layers, grouped-query attention and a tied output embedding. [pack.py](pack.py) checks SHA-256, quantizes weights in groups of 32, retains full-precision normalization and packs the byte-pair merges. The pre-tokenizer is a bounded approximation to the original. The C++ runtime uses 13-bit magnitude dynamic activation quantization and SIMD. It supports unconstrained greedy decoding and runs a fixed 18-token completion probe on the engine. That probe has no role in proposal scores.

The transformer is frozen. We fitted an **ICP-specific output adapter** offline on 85 [authored cases](cases.py) using the quantized decoder's hidden states. The 8,655 coefficients in [adapter.csv](adapter.csv) cover 6 risk tokens, 6 check tokens and 3 stance tokens with a bias each. Each stage fits a ridge regression to correct a scaled next-token score. The correct previous fields are supplied during fitting and the model uses its own previous output during evaluation. [fit.py](fit.py) gives the exact fit. There is no continual learning, training on winners or use of the live trial to tune this release.

Thirteen additional synthetic text variations matched all three fields. They reuse the same evidence templates and are a software check. A model could learn to recognize the evidence card alone. An independent validation set, a rules-only comparison and measurements of real-world effects would be needed to claim additional value. The three replays are historical examples. No replay counts toward the trial.

**Limits.** This narrow reviewer cannot evaluate an arbitrary repository, audit software, verify a forum claim, determine the merits of ending staking or vote. It has no live retrieval of source repositories, whitepapers, network telemetry, market feeds or forum posts. It sees only the described NNS packet and selected structured evidence. Long texts can omit critical details. The dashboard expands generated fields using predefined review questions. Both systems share a host and operator. There is no claim of independent decentralized control. Very fast decisions, rapid bursts, missed history and short deadlines may reduce coverage.

## Public deployments and reproducibility

| Component | Public principal | Installed SHA-256 |
| --- | --- | --- |
| [Language runtime](language.did) | `rtvov-cyaaa-aaack-qaajq-cai` | `8e60a13656e84d70af0010f45476d8f5f705ae5d1354f3289d43f76f05b00fa1` |
| [Collector](collector.did) | `ruuib-paaaa-aaack-qaaja-cai` | `b9706d05f34fea28ae8be7a394ea7ee0a6f7af68920e0f8662170701a8a9d85a` |

Use the toolchain documented [one directory up](../README.md), with NumPy 2.3.5 for inference builds. The C++ fit also uses GCC 14, x86-64 SSE4.1 and OpenMP. Run from the governor directory. The first build downloads roughly 271 MB of pinned inputs into the ignored build directory. The original weights and generated binaries are excluded from Git. Everything needed to rebuild is public.

```sh
export CORE=/path/to/motoko-core/src
export MODEL_ID=thllb-hyaaa-aaack-qaahq-cai
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export DASHBOARD_ID=r5xd5-ziaaa-aaack-qaaiq-cai
export LANGUAGE_ID=rtvov-cyaaa-aaack-qaajq-cai
export SPECIALIST_ID=ruuib-paaaa-aaack-qaaja-cai
npm ci --ignore-scripts
make test test5
make verify5
```

- `make test5` rebuilds both canisters and checks the production Wasm in a local host, caller isolation, constrained cases, evidence rules, timing and dashboard behavior. The local instruction counter simulates chunk boundaries. Live figures come from the SSGI engine.
- `make verify5` builds the five bundles and checks the current installed module hashes, public assets, live comparison read and report freshness. No credentials or deployment rights are required. A change in a deployment or toolchain can change the hashes.
- `make refit` fits the adapter from scratch, compares it to the pinned coefficients and restores the pinned version. Last-digit differences can occur across numerical libraries. After a refit, try `build/p5/infer complete "The purpose of a rollback plan is to"` to test unrestricted next-token generation.
- `node specialist/publish.mjs` writes reports locally when due. `--check` is read-only. The two finite Phase 4 schedules already trigger the combined job, so no additional permanent schedule or signing key is needed.

**Memory.** The deployed language module is 85,053,210 bytes. Its local Wasm heap is 96,993,280 bytes including the packed model. Total physical engine usage may differ. The collector limits pending work to 400 items and stored reviews to 6,000 plus three examples. It surfaces overflow, gaps and dropped records. A failed call retries on a later worker run. Three failures for the same case cause it to be skipped. Errors must be investigated before interpreting results.

For an independent deployment, reserve a new collector ID on your engine using [Reserve.mo](Reserve.mo) only for initial creation. Bind that ID to the language build, deploy the resulting language module to a new canister and rebuild the collector with the resulting language ID. Upgrade the reserved empty collector without reinstalling. Set the two public IDs in [api.mjs](api.mjs) to your deployment and configure the dashboard and weekly publisher for your own observer. The included window is fixed to this study. Never install the reservation module on an active collector.

Original project code is [MIT](../../LICENSE). The upstream weights and tokenizer retain their [Apache 2.0 license](Apache-2.0.txt). The language module embeds that license and [change notice](NOTICE).
