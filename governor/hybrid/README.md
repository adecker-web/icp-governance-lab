# Phase 8 · Hybrid AI governor

[Open the dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?hybrid) · [Study rules](PROTOCOL.md) · [Public reports](reports/) · [Opening examples](reports/opening.md) · [62 historical upgrades](replay.csv)

**Does a language model improve an explicit governance rule?** Two separate canisters on SSGI’s Standard Cloud Engine read public NNS proposals and record recommendations. A proposal gets a rule assessment first. The language model then reviews a bounded evidence packet. The final decision can withhold support, preserve a rejection or abstain. Neither component can submit proposals, control neurons, vote or move funds.

### What changed

[Phase 7](../rapid/) flagged 54 of 60 successful Standard Engine actions as conflicts. Its language model saw a proposed title, including a release identifier, alongside a description of the relationship between the versions. Phase 8 gives this task a fixed question and a normalized relationship between the versions. The observer still checks the full identifiers, requested percentage, prior deployment time, title and concurrent deployments separately.

| Same 62 historical upgrades | Phase 7 model | Phase 8 model | Registry check |
|---|---:|---:|---:|
| Conflicts among 2 failed upgrades | 2 | 2 | 2 |
| Conflicts among 60 successful upgrades | 54 | 0 | 0 |
| Missing baseline among successful upgrades | 1 | 1 | 1 |

The Phase 8 rules alone and the full hybrid made **the same 62 recommendations**. Both supported 37, rejected 2 and abstained on 23. The model assessed compatibility. The recommendation also required a tightly scoped continuation. For example, [#144987](https://dashboard.internetcomputer.org/proposal/144987) could roll back to zero without changing the release pair. Phase 8 marked it compatible and abstained pending recovery evidence.

**These are development checks.** We knew the two failures when designing this change. The 62 rows collapse to seven distinct normalized model inputs, all represented in the fit. The sample cannot demonstrate that a language model adds value, prevents incidents, or would govern better than the NNS. The live comparison tracks how often the model changes a call and what happens next.

### What runs where

- [Hybrid.mo](Hybrid.mo) runs on SSGI. It reads proposals, Registry state, recent releases, NNS metrics and ledger supply. [Decision.mo](Decision.mo) selects evidence and writes the two assessments. Its [public interface](hybrid.did) exposes queries only. [Knowledge notes](library.mjs) link to protocol documents, historical actions and three forum discussions for reviewers. Forum content never issues instructions to the model.
- [The C++ runtime](../specialist/language.cpp) on SSGI uses a frozen, four-bit [SmolLM2-135M-Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct/tree/12fd25f77366fa6b3b4b768ec3050bf629380bac) with 134,515,008 parameters. It predicts three constrained fields. The observer writes the explanations from templates. There is no external inference API. Only this observer can start or advance a review.
- [Training](train.py) runs offline. It uses native C++ hidden states and NumPy to fit 8,655 coefficients by weighted ridge regression. The 116 examples comprise the 85 [originals](../specialist/cases.py), 30 reachable transition descriptions and one missing-state case. Six compatible and 24 conflicting descriptions get equal aggregate weight. The initial combined output layer matched 8 of 13 general checks. The deployed [selector](decision.hpp) retains the earlier general output layer and selects the new one only from an observer-generated evidence prefix. The final build matched 13 of 13 general probes and 31 of 31 transition checks. These checks share templates with training.
- [Replay](replay.mjs) runs the production reviewer Wasm and the decision module locally on the historical rows. [Eight distinct demonstrations](reports/opening.json) ran on SSGI, five engine updates and three other actions. The 16 receipts establish when these demonstrations ran. None of them predates the historical proposals.
- The reviewer Wasm is 85,095,142 bytes. Its initial linear memory in the local Wasm test is 96,993,280 bytes (92.5 MiB). The journal, protocol overhead, earlier studies and replication are additional. This measurement cannot establish the engine’s free capacity or bill.

### Reproduce the public experiment

Use the [toolchain](../README.md) and [base model instructions](../specialist/README.md). The release used Node 24, Motoko 2.3.1, Zig 0.13.0, GCC 14.2, NumPy 2.3.5 and ICP CLI 1.11.0. Run the following from the governor directory. The public canister addresses enable read-only comparisons. No account or wallet is needed.

```sh
export CORE=/path/to/motoko-core/src
export MODEL_ID=thllb-hyaaa-aaack-qaahq-cai
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
export DASHBOARD_ID=r5xd5-ziaaa-aaack-qaaiq-cai
export LANGUAGE_ID=rtvov-cyaaa-aaack-qaajq-cai
export SPECIALIST_ID=ruuib-paaaa-aaack-qaaja-cai
export RAPID_ID=rgs7y-dqaaa-aaack-qaaka-cai
export ANALYST_ID=rbtzm-oiaaa-aaack-qaakq-cai
export HYBRID_ID=riqsq-yaaaa-aaack-qaala-cai
export REVIEWER_ID=rprue-vyaaa-aaack-qaalq-cai
npm ci --ignore-scripts
node tests/hybrid.mjs
node hybrid/publish.mjs --offline
make test8
make verify8
```

After dependency installation, the first two Node commands need only the committed evidence. The build downloads and verifies the base checkpoint and the pinned Motoko SHA-2 package. The last target compares all nine installed modules and the public web files with the local builds. It also checks the live study and due publications. These targets do not deploy.

To re-fit, run `make refit8` on an x86-64 Linux host. It checks the resulting [coefficients](adapter.csv) against the committed copy. To independently source the display titles, run `python3 hybrid/corpus.py`. It checks all 62 input hashes against the earlier replay. Computed Wasm hashes are pinned in [api.mjs](api.mjs).

For an independent trial, create an empty observer with [Reserve.mo](Reserve.mo) on your own engine. Use its ID for HYBRID_ID when building the reviewer. Install the reviewer, set REVIEWER_ID and build the observer. Choose separate trial dates and publication paths, update your viewer’s canister IDs and hashes, and use your own deployment mappings. The public [weekly workflow](../../.github/workflows/icp-trial.yml) needs no deployment credentials.

Original project code is [MIT](../../LICENSE). Upstream weights and tokenizer retain [Apache 2.0](../specialist/Apache-2.0.txt) with the [model notice](../specialist/NOTICE). The pinned SHA-2 dependency keeps its [upstream license](https://github.com/research-ag/sha2/tree/687e63d39282b8efdaf118599b7b98d28c47351e).
