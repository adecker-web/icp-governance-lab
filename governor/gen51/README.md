# Phase 51 · Second-generation SSGI governance reviewer

[Dashboard](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?gen51) · [Trial](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?trial) · [Training reproduction](https://github.com/adecker-web/icp-governance-lab/actions/runs/52977689490) · [Evaluation workflow](https://github.com/adecker-web/icp-governance-lab/actions/workflows/icp-gen51-verify.yml)

**Research candidate only.** The original reviewer stays in the 90-day study. Gen 2 has no authority over neurons, votes, canister upgrades or payments. The Lab produced a new checkpoint. The test results do **not** support promoting it.

## What changed

We copied SmolLM2-135M-Instruct with the SSGI Phase 23 rollout reader. We updated all 576 learned scale values in the decoder's final RMS normalization layer. All other base weights stayed fixed. A further 1,536 learned weights map the 512 department responses into three action scores. These are narrow changes to an existing model. There was no training from scratch or open-ended self-modification.

1. [Protocol](PROTOCOL.md) [6971dee](https://github.com/adecker-web/icp-governance-lab/commit/6971dee05dbe8a293dd63b6eb853acce23b3b1c0) fixed the comparison in advance.
2. [Decoder](encode.cpp) ran natively. Its own predicted risk and check fed the action prediction. The 648 training packets came from the earlier rollout lessons. The inputs use the original action scores and hidden features. The seven SSGI Training Lab department canisters returned 331,776 advisory bits, all matched locally. They share infrastructure and cannot be counted as independent organizations.
3. [Optimizer](train.cpp) and [input commitments](manifest.json) were published before scoring. Canister `6vtow-eiaaa-aaaeo-qaaqq-cai` ran the optimizer on initialization on SSGI Training Lab subnet `oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae`. It exposes a checkpoint query and has no update endpoint or timer. The [IC receipt](receipt.json) binds the Wasm and output digests to that canister at capture time. It does not certify the usefulness of the data or future deployments.
4. The optimizer minimizes a cost-sensitive margin loss using cached causal features and an approximate derivative for the quantized output projection. It starts with 216 packets and takes six rounds of 72 new and 120 replayed packets. It retains up to 384 examples and prioritizes low margins and unsafe errors. Total replay count is 720. Base scale changes are bounded by 0.12 and readout weights by 0.20. The prior action head already fit the training actions. The optimization targets margins. Training fit is not evidence of generalization.
5. [Checkpoint and test code](https://github.com/adecker-web/icp-governance-lab/commit/29cb42db17c8208ccb06a6eb76a09c49381df581) were published before the new evaluation. The 8,616 bytes contain 576 little-endian float32 scales, 3 × 512 float32 readout weights and seven records of six uint32 training counters. Native, local Wasm and certified Lab outputs match exactly. [Inference](infer.py) replaces the final 2,304 bytes of a verified copy of the public quantized decoder, then runs full native inference and queries the departments again. No live model canister was replaced.

## Results and limits

[Every call](results.json) · [Prior outputs](baseline.json) · [New outputs and exact vote bits](outputs.json) · [Payment comparison](payment.json)

Unsafe approvals count a Proceed when the key says Hold or Defer. The two columns for each test give correct answers and unsafe approvals respectively.

| Method | Earlier 60 correct | Unsafe | New 72 correct | Unsafe |
| --- | ---: | ---: | ---: | ---: |
| Original live version replayed with checks | 26 | 10 | 26 | 9 |
| Phase 23 with its checks | 27 | 18 | 27 | 45 |
| Untuned Phase 23 action | 26 | 18 | 27 | 45 |
| Tuned decoder only | 24 | 21 | 26 | 43 |
| Gen 2 with advisory correction | 24 | 21 | 26 | 43 |
| Gen 2 with technical checks | 25 | 21 | 26 | 43 |
| Structured evidence alone | — | — | 72 | 0 |
| Gen 2 with technical and structured checks | — | — | 70 | 0 |

- The 60 earlier cases were published in Phase 23. They measure regressions. Across the 190 packets, the advisory correction changed 104 recorded score gaps and zero selected actions. The raw tuned model lost accuracy on both labeled tests.
- The 72 new simulations are 24 matched triplets across eight responsibilities. The structured reader receives trusted simulator fields. Text and rollout context are the only decoder inputs. The full system got 22 triplets entirely right. It deferred valid principal case N36 and supply case N69. The rules alone did better. Matching the generator's arithmetic does not demonstrate reliable extraction of evidence from natural language.
- On 58 historical stages, Gen 2 held both later reversals (144962 and 144973) from **one incident** and proceeded on the other 56. Phase 23 did the same. The original reviewer held those two, held eight other stages and deferred five. Reversal absence cannot establish that approval was safe. No new structured attachment was supplied on either older set. These rows measure technical responses only.
- No evaluation packet exactly matched a training text and context pair. Internal authorship, repeated templates, prior task exposure, sparse reversal evidence and different input access limit comparisons. None of these sets measures live performance, general intelligence or the economic effects of ending staking.
- [Forward comparison](forward.mjs) replays eligible certified rollout records after capture. At release zero records qualified and three startup examples were excluded. Subsequent verification runs can report new pairs in the Actions step summary. Replays must never count as prospective advice. Without an independently bound attachment the full reviewer can only hold or defer.

## How earlier upgrades are used

[Reviewer](reviewer.mjs) combines the model and evidence checks. Any hold wins. Otherwise incomplete evidence defers. Proceed requires every applicable supplied check to pass. Callers must determine the required checks and authenticate evidence independently. Simulation inputs do not prove their own provenance.

| Prior work | Use in Gen 2 |
| --- | --- |
| Observer, rollout studies and reviewers through Phase 23 | Reuse the original certified matching pipeline, model prompts, adapters, release flags, limit checks, regression, differential, adaptive, stateful and peer test outcomes. Keep the original reviewer as the control. |
| Phases 24–38 | Retain typed study functions in `studies` with their original argument formats. Exit forecasts only hold or defer. Reuse account reconciliation, ledger and claim checks. Historical financial scenarios stay separate from training labels. |
| Phases 39–42 | Reuse treasury and panel controls, challenge reconciliation, 512 advisory classifiers in seven departments, and integer arithmetic. |
| Phases 43–46 | Inspect the earlier formal results with their original scope. Recheck proof and correction archives and curriculum through `replay()`. The prior task-specific heads remain separate. |
| Phases 47–48 | Retain the adaptive question and one-false-answer simulator, the 19-question bound in its original finite problem, and common-control analysis. Missing ownership records defer. Undocumented relationships can escape detection. |
| Phases 49–50 | Reuse the hybrid payment policy, replay buffer design and protected ranking. Compare Phase 50's final primary learned adapter with both decoders. Preserve the prior ranking without a trusted type. |

The older analyses remain callable in their own domains. They are neither merged into a single weight matrix nor all automatically invoked for every proposal. New weight training uses the 648 rollout lessons and department features. Other historical cases and proofs serve as controls, external tools or tests.

The new decoder with the original payment adapter and no protection caught 4,256 of 5,147 blocked claims within five reports on the same 6,144 Phase 50 simulations, down from 4,268. Six entered the budget and 18 left it. With a trusted synthetic operation type, the protected route preserved 4,489 early catches and 37,942 total reports with no individual delay. A fixed type-aware rule already matched that early count. The two proposed routes passed 78,172 full transcripts including clean and single-fault positions. These counts depend on the fault model and do not represent payments executed.

[Gate51.lean](Gate51.lean) proves eight properties, including hold priority and a requirement that every check agree before proceeding. [Decisions51.lean](Decisions51.lean) checks 72 concrete rule results and combinations. [Audit](audit.py) reconstructs inputs independently, including the simple single-parent controller chains used here. The ownership theorem starts with summary counts. It does not verify arbitrary ownership graphs. Proofs cover the Lean functions under their assumptions. They do not prove the neural model, JavaScript implementation, external evidence, or overall governance safe.

## Reproduce

Run from `governor/` on x86-64 Linux with Node 24, Python 3.12+, GCC with OpenMP, Lean 4.19.0 and Zig 0.14.1 on PATH. The workflows pin the relevant tools. Use public inputs only. Verification uses read-only queries. No deployment identity is needed.

```sh
export OBSERVER_ID=r2wfj-uqaaa-aaack-qaaia-cai
npm ci --ignore-scripts --no-fund --no-audit
python3 -m pip install numpy==2.3.5
make test51
make refit51
make verify51
```

`test51` checks archived evidence without retraining. `refit51` builds the original training features, reruns the optimizer and compares the Lab receipt. `verify51` restores the original decoder, builds the second generation, scores the three sets, repeats the transfer study, checks Lean declarations, compares eligible journal records and exercises the dashboard. The workflow checks input, output and checkpoint digests against this release. A different candidate needs a new protocol and fresh cases.

To exercise the installed decoder after `make evaluate51`, pass an array of up to 128 public packets. Use the verified input format from [fixtures](fixtures.mjs). The CLI strips labels and prior outputs, runs one local batch at a time and sends derived feature vectors to the seven departments. A failure aborts the batch. CLI results are labeled as unverified simulations.

```sh
node -e 'const r=require("./build/51/cases.json").find(x=>x.id==="N36"); console.log(JSON.stringify([{facts:r.facts,signal:r.signal}]))' | node gen51/run.mjs
```

Supported optional `checks` include `exit`, `ownership`, `accounts`, `ledger`, `investigate`, `formal`, `treasury`, `panel` and `challenge`. Unknown checks defer. The `replay()` interface returns `identify(target, flip)` and `payment(index, known, flip)` for the bounded simulators. Only the synthetic payment simulator supplies the operation type when `known` is true.

Before any promotion, require prospective paired records, independent evidence binding, fewer unsafe approvals than the existing reviewer, no additional missed reversals and an explicit review of deferrals. The 90-day trial remains an unchanged control.
